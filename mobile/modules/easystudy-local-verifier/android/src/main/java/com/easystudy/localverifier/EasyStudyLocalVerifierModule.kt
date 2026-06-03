package com.easystudy.localverifier

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import com.google.mlkit.genai.prompt.GenerationConfig
import com.google.mlkit.genai.prompt.ImagePart
import com.google.mlkit.genai.prompt.ModelConfig
import com.google.mlkit.genai.prompt.ModelPreference
import com.google.mlkit.genai.prompt.ModelReleaseStage
import com.google.mlkit.genai.prompt.TextPart
import com.google.mlkit.genai.prompt.generateContentRequest
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.time.Instant

class EasyStudyLocalVerifierModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("EasyStudyLocalVerifier")

    AsyncFunction("verifyImage") Coroutine { input: VerifyImageInput ->
      verifyImage(input)
    }
  }

  private suspend fun verifyImage(input: VerifyImageInput): Map<String, Any?> {
    val context = appContext.reactContext ?: return unsupported("React context is unavailable.")
    val bitmap = decodeBitmap(context, input.imageUri)
      ?: return retake("The selected image cannot be decoded.", confidence = 0)

    val modelConfig = ModelConfig.Builder().apply {
      releaseStage = ModelReleaseStage.PREVIEW
      preference = ModelPreference.FAST
    }.build()
    val generationConfig = GenerationConfig.Builder().apply {
      this.modelConfig = modelConfig
    }.build()
    val generativeModel = Generation.getClient(generationConfig)

    when (val status = generativeModel.checkStatus()) {
      FeatureStatus.UNAVAILABLE -> {
        return unsupported("AICore Prompt API is unavailable on this Android device.")
      }
      FeatureStatus.DOWNLOADING -> {
        return unsupported("AICore model is still downloading. Try again later.")
      }
      FeatureStatus.DOWNLOADABLE -> {
        val ready = downloadModel(generativeModel)
        if (!ready) return unsupported("AICore model download did not complete.")
      }
      FeatureStatus.AVAILABLE -> Unit
      else -> {
        return unsupported("Unexpected AICore status: $status.")
      }
    }

    return try {
      val response = generativeModel.generateContent(
        generateContentRequest(ImagePart(bitmap), TextPart(input.prompt)) {
          temperature = 0.1f
          topK = 8
          candidateCount = 1
        },
      )
      val text = response.candidates.firstOrNull()?.text ?: ""
      parseModelVerdict(text, input.kind)
    } catch (error: Throwable) {
      unsupported(error.message ?: "AICore verification failed.")
    }
  }

  private suspend fun downloadModel(generativeModel: com.google.mlkit.genai.prompt.GenerativeModel): Boolean {
    var completed = false
    generativeModel.download().collect { status ->
      when (status) {
        DownloadStatus.DownloadCompleted -> completed = true
        is DownloadStatus.DownloadFailed -> throw status.e
        else -> Unit
      }
    }
    return completed || generativeModel.checkStatus() == FeatureStatus.AVAILABLE
  }

  private suspend fun decodeBitmap(context: Context, imageUri: String): Bitmap? = withContext(Dispatchers.IO) {
    val uri = Uri.parse(imageUri)
    if (uri.scheme == "file" && uri.path != null) {
      return@withContext BitmapFactory.decodeFile(File(uri.path!!).absolutePath)
    }

    context.contentResolver.openInputStream(uri)?.use { stream ->
      BitmapFactory.decodeStream(stream)
    }
  }

  private fun parseModelVerdict(rawText: String, kind: String): Map<String, Any?> {
    val jsonText = rawText.substringAfter("{", missingDelimiterValue = "")
      .substringBeforeLast("}", missingDelimiterValue = "")
      .takeIf { it.isNotBlank() }
      ?.let { "{$it}" }

    if (jsonText.isNullOrBlank()) {
      return retake("Model did not return a JSON verdict.", confidence = 40)
    }

    return try {
      val json = JSONObject(jsonText)
      val status = json.optString("status", "needs_retake").lowercase()
      val normalizedStatus = if (status == "verified") "verified" else "needs_retake"
      val confidence = json.optDouble("confidence", defaultConfidence(normalizedStatus, kind).toDouble())
        .toInt()
        .coerceIn(0, 100)
      val reason = json.optString("reason", defaultReason(normalizedStatus, kind)).ifBlank {
        defaultReason(normalizedStatus, kind)
      }
      mapOf(
        "status" to normalizedStatus,
        "confidence" to confidence,
        "engine" to "android-aicore",
        "reason" to reason,
        "checked_at" to Instant.now().toString(),
        "model" to "mlkit-genai-prompt-preview-fast",
      )
    } catch (_: Throwable) {
      retake("Model returned malformed JSON.", confidence = 40)
    }
  }

  private fun defaultConfidence(status: String, kind: String): Int {
    if (status == "verified") return 78
    return if (kind == "student_card") 35 else 40
  }

  private fun defaultReason(status: String, kind: String): String {
    if (status == "verified") return "Image passed Android on-device verification."
    return if (kind == "student_card") {
      "Student card photo is unclear or does not look like a student ID."
    } else {
      "Seat photo is unclear or does not look like a study-room seat."
    }
  }

  private fun unsupported(reason: String) = mapOf(
    "status" to "unsupported",
    "confidence" to 0,
    "engine" to "android-aicore",
    "reason" to reason,
    "checked_at" to Instant.now().toString(),
    "model" to "mlkit-genai-prompt-preview-fast",
  )

  private fun retake(reason: String, confidence: Int) = mapOf(
    "status" to "needs_retake",
    "confidence" to confidence.coerceIn(0, 100),
    "engine" to "android-aicore",
    "reason" to reason,
    "checked_at" to Instant.now().toString(),
    "model" to "mlkit-genai-prompt-preview-fast",
  )
}

class VerifyImageInput : Record {
  @Field
  lateinit var imageUri: String

  @Field
  lateinit var kind: String

  @Field
  lateinit var prompt: String
}
