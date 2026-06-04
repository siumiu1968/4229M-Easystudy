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
    val context = appContext.reactContext ?: return unsupported(reason("react_context_unavailable", "React context is unavailable."))
    val decoded = decodeBitmap(context, input.imageUri)
    val bitmap = decoded.bitmap ?: return retake(
      decoded.failureReason ?: reason("image_decode_failed", "Android could not decode the selected image."),
      confidence = 0,
    )

    val modelConfig = ModelConfig.Builder().apply {
      releaseStage = ModelReleaseStage.PREVIEW
      preference = ModelPreference.FAST
    }.build()
    val generationConfig = GenerationConfig.Builder().apply {
      this.modelConfig = modelConfig
    }.build()
    val generativeModel = Generation.getClient(generationConfig)

    val featureStatus = try {
      generativeModel.checkStatus()
    } catch (error: Throwable) {
      return unsupported(reason("aicore_status_check_failed", describeThrowable(error)))
    }

    when (featureStatus) {
      FeatureStatus.UNAVAILABLE -> {
        return unsupported(reason("aicore_unavailable", "ML Kit GenAI Prompt API is unavailable on this Android device."))
      }
      FeatureStatus.DOWNLOADING -> {
        return unsupported(reason("aicore_model_downloading", "AICore model is still downloading. Try again later."))
      }
      FeatureStatus.DOWNLOADABLE -> {
        val ready = try {
          downloadModel(generativeModel)
        } catch (error: Throwable) {
          return unsupported(reason("aicore_model_download_failed", describeThrowable(error)))
        }
        if (!ready) {
          return unsupported(reason("aicore_model_download_incomplete", "AICore model download finished without an available model."))
        }
      }
      FeatureStatus.AVAILABLE -> Unit
      else -> {
        return unsupported(reason("aicore_unexpected_status", "Unexpected AICore status: $featureStatus."))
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
      if (text.isBlank()) {
        return retake(reason("model_empty_response", "AICore returned no text candidates."), confidence = 35)
      }
      parseModelVerdict(text, input.kind)
    } catch (error: Throwable) {
      unsupported(reason("model_generation_failed", describeThrowable(error)))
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

  private suspend fun decodeBitmap(context: Context, imageUri: String): DecodeBitmapResult = withContext(Dispatchers.IO) {
    val trimmedUri = imageUri.trim()
    if (trimmedUri.isBlank()) {
      return@withContext DecodeBitmapResult(
        failureReason = reason("image_uri_missing", "No image URI was provided."),
      )
    }

    val uri = try {
      Uri.parse(trimmedUri)
    } catch (error: Throwable) {
      return@withContext DecodeBitmapResult(
        failureReason = reason("image_uri_invalid", describeThrowable(error)),
      )
    }

    try {
      when (uri.scheme) {
        "file" -> {
          val path = uri.path
          if (path.isNullOrBlank()) {
            return@withContext DecodeBitmapResult(
              failureReason = reason("image_uri_invalid", "File URI does not include a path."),
            )
          }
          val bitmap = BitmapFactory.decodeFile(File(path).absolutePath)
          return@withContext if (bitmap == null) {
            DecodeBitmapResult(
              failureReason = reason("image_decode_failed", "Android could not decode the file image."),
            )
          } else {
            DecodeBitmapResult(bitmap = bitmap)
          }
        }
        "content" -> {
          val bitmap = context.contentResolver.openInputStream(uri)?.use { stream ->
            BitmapFactory.decodeStream(stream)
          }
          return@withContext if (bitmap == null) {
            DecodeBitmapResult(
              failureReason = reason("image_decode_failed", "Android could not decode the content URI image."),
            )
          } else {
            DecodeBitmapResult(bitmap = bitmap)
          }
        }
        null -> {
          val bitmap = BitmapFactory.decodeFile(File(trimmedUri).absolutePath)
          return@withContext if (bitmap == null) {
            DecodeBitmapResult(
              failureReason = reason("image_uri_invalid", "Image path is not a readable file URI or content URI."),
            )
          } else {
            DecodeBitmapResult(bitmap = bitmap)
          }
        }
        else -> {
          return@withContext DecodeBitmapResult(
            failureReason = reason("image_uri_unsupported_scheme", "Unsupported image URI scheme: ${uri.scheme}."),
          )
        }
      }
    } catch (error: Throwable) {
      return@withContext DecodeBitmapResult(
        failureReason = reason("image_decode_exception", describeThrowable(error)),
      )
    }
  }

  private fun parseModelVerdict(rawText: String, kind: String): Map<String, Any?> {
    val jsonText = rawText.substringAfter("{", missingDelimiterValue = "")
      .substringBeforeLast("}", missingDelimiterValue = "")
      .takeIf { it.isNotBlank() }
      ?.let { "{$it}" }

    if (jsonText.isNullOrBlank()) {
      return retake(reason("model_non_json_response", "AICore returned text without a JSON verdict."), confidence = 40)
    }

    return try {
      val json = JSONObject(jsonText)
      val status = json.optString("status", "needs_retake").lowercase()
      val normalizedStatus = if (status == "verified") "verified" else "needs_retake"
      val confidence = json.optDouble("confidence", defaultConfidence(normalizedStatus, kind).toDouble())
        .toInt()
        .coerceIn(0, 100)
      val modelReason = json.optString("reason", defaultReason(normalizedStatus, kind)).ifBlank {
        defaultReason(normalizedStatus, kind)
      }
      val reasonCode = if (normalizedStatus == "verified") "model_verified" else "model_needs_retake"
      mapOf(
        "status" to normalizedStatus,
        "confidence" to confidence,
        "engine" to "android-aicore",
        "reason" to reason(reasonCode, modelReason),
        "checked_at" to Instant.now().toString(),
        "model" to "mlkit-genai-prompt-preview-fast",
      )
    } catch (_: Throwable) {
      retake(reason("model_malformed_json", "AICore returned malformed JSON verdict."), confidence = 40)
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

  private fun reason(code: String, detail: String): String {
    return "$code: ${safeDetail(detail)}"
  }

  private fun safeDetail(detail: String): String {
    return detail
      .replace(Regex("\\s+"), " ")
      .trim()
      .ifBlank { "No detail provided." }
      .take(240)
  }

  private fun describeThrowable(error: Throwable): String {
    val name = error::class.java.simpleName.ifBlank {
      error::class.java.name
    }
    val message = error.message?.let(::safeDetail).orEmpty()
    return if (message.isBlank()) name else "$name: $message"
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

private data class DecodeBitmapResult(
  val bitmap: Bitmap? = null,
  val failureReason: String? = null,
)
