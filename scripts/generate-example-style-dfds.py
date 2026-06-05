from __future__ import annotations

import math
import textwrap
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


OUT_DIR = Path("docs/diagrams")

YELLOW = (248, 239, 157)
GREY = (214, 214, 214)
BLACK = (22, 22, 22)
WHITE = (255, 255, 255)
LINE = (30, 30, 30)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/Library/Fonts/Arial Bold.ttf" if bold else "/Library/Fonts/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]
    for candidate in candidates:
        try:
            return ImageFont.truetype(candidate, size)
        except OSError:
            continue
    return ImageFont.load_default()


FONT_12 = font(12)
FONT_13 = font(13)
FONT_14 = font(14)
FONT_15 = font(15)
FONT_16 = font(16)
FONT_18 = font(18)
FONT_20 = font(20, bold=True)
FONT_22 = font(22, bold=True)


@dataclass(frozen=True)
class Box:
    x: int
    y: int
    w: int
    h: int

    @property
    def left(self) -> tuple[int, int]:
        return (self.x, self.y + self.h // 2)

    @property
    def right(self) -> tuple[int, int]:
        return (self.x + self.w, self.y + self.h // 2)

    @property
    def top(self) -> tuple[int, int]:
        return (self.x + self.w // 2, self.y)

    @property
    def bottom(self) -> tuple[int, int]:
        return (self.x + self.w // 2, self.y + self.h)

    @property
    def center(self) -> tuple[int, int]:
        return (self.x + self.w // 2, self.y + self.h // 2)


class Canvas:
    def __init__(self, width: int, height: int) -> None:
        self.image = Image.new("RGB", (width, height), WHITE)
        self.draw = ImageDraw.Draw(self.image)
        self.width = width
        self.height = height

    def text_center(self, box: Box, text: str, fnt: ImageFont.ImageFont, fill=BLACK, max_chars: int | None = None) -> None:
        lines: list[str] = []
        for raw in text.split("\n"):
            if max_chars:
                lines.extend(textwrap.wrap(raw, max_chars) or [""])
            else:
                lines.append(raw)
        line_boxes = [self.draw.textbbox((0, 0), line, font=fnt) for line in lines]
        total_h = sum(b[3] - b[1] for b in line_boxes) + max(0, len(lines) - 1) * 3
        y = box.y + (box.h - total_h) / 2
        for line, bbox in zip(lines, line_boxes):
            tw = bbox[2] - bbox[0]
            th = bbox[3] - bbox[1]
            self.draw.text((box.x + (box.w - tw) / 2, y), line, font=fnt, fill=fill)
            y += th + 3

    def label(self, x: int, y: int, text: str, *, anchor: str = "mm", fnt=FONT_12) -> None:
        self.draw.multiline_text((x, y), text, fill=BLACK, font=fnt, anchor=anchor, align="center", spacing=2)

    def entity(self, box: Box, text: str) -> None:
        self.draw.rectangle([box.x, box.y, box.x + box.w, box.y + box.h], fill=YELLOW, outline=BLACK, width=2)
        self.text_center(box, text, FONT_15, max_chars=16)

    def process(self, box: Box, number: str, text: str, *, large: bool = False) -> None:
        r = 18 if large else 14
        band = 28 if large else 22
        self.draw.rounded_rectangle([box.x, box.y, box.x + box.w, box.y + box.h], radius=r, fill=WHITE, outline=BLACK, width=2)
        self.draw.pieslice([box.x, box.y, box.x + 2 * r, box.y + 2 * r], 180, 270, fill=YELLOW, outline=YELLOW)
        self.draw.pieslice([box.x + box.w - 2 * r, box.y, box.x + box.w, box.y + 2 * r], 270, 360, fill=YELLOW, outline=YELLOW)
        self.draw.rectangle([box.x + r, box.y, box.x + box.w - r, box.y + band], fill=YELLOW)
        self.draw.line([box.x, box.y + band, box.x + box.w, box.y + band], fill=BLACK, width=2)
        self.draw.pieslice([box.x, box.y + box.h - 2 * r, box.x + 2 * r, box.y + box.h], 90, 180, fill=YELLOW, outline=YELLOW)
        self.draw.pieslice([box.x + box.w - 2 * r, box.y + box.h - 2 * r, box.x + box.w, box.y + box.h], 0, 90, fill=YELLOW, outline=YELLOW)
        self.draw.rectangle([box.x + r, box.y + box.h - band, box.x + box.w - r, box.y + box.h], fill=YELLOW)
        self.draw.line([box.x, box.y + box.h - band, box.x + box.w, box.y + box.h - band], fill=BLACK, width=2)
        self.draw.text((box.x + 8, box.y + 4), number, font=FONT_12 if not large else FONT_14, fill=BLACK)
        body = Box(box.x + 8, box.y + band, box.w - 16, box.h - band * 2)
        self.text_center(body, text, FONT_16 if large else FONT_13, max_chars=18)

    def datastore(self, box: Box, number: str, text: str) -> None:
        id_w = 48
        self.draw.rectangle([box.x, box.y, box.x + id_w, box.y + box.h], fill=GREY, outline=BLACK, width=2)
        self.draw.rectangle([box.x + id_w, box.y, box.x + box.w, box.y + box.h], fill=YELLOW, outline=BLACK, width=2)
        self.text_center(Box(box.x, box.y, id_w, box.h), number, FONT_14)
        self.text_center(Box(box.x + id_w, box.y, box.w - id_w, box.h), text, FONT_13, max_chars=14)

    def arrow(self, points: list[tuple[int, int]], label: str | None = None, label_xy: tuple[int, int] | None = None) -> None:
        self.draw.line(points, fill=LINE, width=2, joint="curve")
        self._arrow_head(points[-2], points[-1])
        if label and label_xy:
            self.label(label_xy[0], label_xy[1], label, fnt=FONT_12)

    def _arrow_head(self, start: tuple[int, int], end: tuple[int, int]) -> None:
        sx, sy = start
        ex, ey = end
        angle = math.atan2(ey - sy, ex - sx)
        size = 13
        spread = math.radians(28)
        left = (ex - size * math.cos(angle - spread), ey - size * math.sin(angle - spread))
        right = (ex - size * math.cos(angle + spread), ey - size * math.sin(angle + spread))
        self.draw.polygon([end, left, right], fill=LINE)

    def save(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        self.image.save(path)


def draw_context() -> Path:
    c = Canvas(1400, 760)
    student = Box(80, 270, 180, 110)
    system = Box(540, 210, 310, 210)
    firebase = Box(1050, 100, 220, 100)
    library = Box(1010, 500, 260, 100)

    c.entity(student, "Student User")
    c.process(system, "0", "EasyStudy\nSystem", large=True)
    c.entity(firebase, "Firebase Auth /\nGoogle Sign-In")
    c.entity(library, "Public Library\nRoom Data")

    c.arrow([student.right, (400, 325), system.left], "login, search,\nseat and queue actions", (365, 295))
    c.arrow([system.left, (400, 365), (260, 365)], "room status,\nalerts, profile", (365, 405))
    c.arrow([(850, 250), (970, 155), firebase.left], "Google ID token", (930, 165))
    c.arrow([firebase.left, (950, 185), (850, 295)], "auth result", (930, 225))
    c.arrow([library.left, (905, 550), (850, 360)], "room metadata", (940, 495))

    c.save(OUT_DIR / "easystudy-dfd-context-example-style.png")
    return OUT_DIR / "easystudy-dfd-context-example-style.png"


def draw_level0() -> Path:
    c = Canvas(2100, 1320)
    student_auth = Box(60, 110, 180, 105)
    student_search = Box(60, 330, 180, 105)
    student_seat = Box(60, 560, 180, 105)
    student_queue = Box(60, 775, 180, 105)
    student_report = Box(60, 1035, 180, 105)
    firebase = Box(1210, 95, 260, 95)
    library = Box(1210, 315, 285, 95)
    p1 = Box(360, 100, 245, 120)
    p2 = Box(360, 320, 245, 120)
    p3 = Box(360, 550, 255, 120)
    p4 = Box(760, 550, 255, 120)
    p5 = Box(1120, 775, 255, 125)
    p6 = Box(360, 1020, 270, 120)
    d1a = Box(760, 130, 265, 60)
    d1b = Box(1515, 835, 265, 60)
    d2a = Box(760, 350, 270, 60)
    d2b = Box(760, 1095, 270, 60)
    d3a = Box(760, 690, 270, 60)
    d3b = Box(1515, 735, 270, 60)
    d4 = Box(1120, 590, 300, 60)
    d5 = Box(1515, 645, 265, 60)
    d6 = Box(760, 1010, 285, 60)
    d7 = Box(1515, 925, 265, 60)

    for item in (student_auth, student_search, student_seat, student_queue, student_report):
        c.entity(item, "Student User")
    c.entity(firebase, "Firebase Auth /\nGoogle")
    c.entity(library, "Public Library\nRoom Data")
    c.process(p1, "1", "Authenticate\nUser")
    c.process(p2, "2", "Search\nRooms")
    c.process(p3, "3", "Register\nCurrent Seat")
    c.process(p4, "4", "Manage\nRelease Queue")
    c.process(p5, "5", "Confirm\nHandover")
    c.process(p6, "6", "Submit Availability\nReport")
    c.datastore(d1a, "D1", "Users /\nProfiles")
    c.datastore(d1b, "D1", "Users /\nProfiles")
    c.datastore(d2a, "D2", "Room\nCatalog")
    c.datastore(d2b, "D2", "Room\nCatalog")
    c.datastore(d3a, "D3", "Seat\nSessions")
    c.datastore(d3b, "D3", "Seat\nSessions")
    c.datastore(d4, "D4", "Release /\nQueue Records")
    c.datastore(d5, "D5", "Handover\nRecords")
    c.datastore(d6, "D6", "Availability\nReports")
    c.datastore(d7, "D7", "Notifications")

    c.arrow([(240, 145), (360, 145)], "login details", (300, 122))
    c.arrow([(360, 185), (240, 185)], "session", (300, 207))
    c.arrow([(605, 160), d1a.left], "profile data", (685, 132))
    c.arrow([(605, 140), (1210, 140)], "Google token", (1070, 112))
    c.arrow([(1210, 175), (605, 190)], "sign-in result", (1085, 205))

    c.arrow([(240, 365), (360, 365)], "search criteria", (300, 342))
    c.arrow([(360, 405), (240, 405)], "room list", (300, 427))
    c.arrow([(605, 365), d2a.left], "room query", (685, 337))
    c.arrow([d2a.left, (650, 405), (605, 405)], "room availability", (680, 430))
    c.arrow([library.left, (1110, 365), (605, 385)], "room metadata", (1090, 335))
    c.arrow([(605, 420), (760, 405)], "catalog update", (685, 438))

    c.arrow([(240, 595), (360, 595)], "seat details", (300, 572))
    c.arrow([(360, 635), (240, 635)], "registered seat", (300, 657))
    c.arrow([(615, 610), (700, 610), (700, 720), d3a.left], "active session", (685, 650))
    c.arrow([(615, 590), (760, 590)], "release request", (690, 567))

    c.arrow([(240, 810), (690, 810), (690, 630), p4.left], "release or\njoin queue", (455, 785))
    c.arrow([p4.left, (690, 650), (690, 850), (240, 850)], "queue status", (455, 872))
    c.arrow([d3a.top, (895, 675), (760, 650)], "active seat", (795, 677))
    c.arrow([p4.right, d4.left], "release and\nqueue update", (1080, 608))
    c.arrow([(1015, 620), (1120, 815)], "accepted claim", (1070, 722))

    c.arrow([(240, 820), (1120, 820)], "handover\nconfirmation", (540, 835))
    c.arrow([(1420, 620), (1445, 620), (1445, 785), p5.right], "accepted release", (1465, 715))
    c.arrow([p5.right, d5.left], "handover record", (1455, 675))
    c.arrow([p5.right, (1465, 785), d3b.left], "seat update", (1465, 752))
    c.arrow([p5.right, (1465, 865), d1b.left], "profile update", (1465, 842))
    c.arrow([p5.right, (1465, 925), d7.left], "completion notice", (1465, 912))
    c.arrow([p5.left, (690, 870), (240, 850)], "handover result", (760, 895))

    c.arrow([(240, 1070), (360, 1070)], "occupancy report", (300, 1047))
    c.arrow([(360, 1110), (240, 1110)], "report receipt", (300, 1132))
    c.arrow([(630, 1050), d6.left], "formatted report", (700, 997))
    c.arrow([(630, 1100), d2b.left], "latest occupancy", (700, 1130))

    c.save(OUT_DIR / "easystudy-dfd-level0-example-style.png")
    return OUT_DIR / "easystudy-dfd-level0-example-style.png"


def draw_level1() -> Path:
    c = Canvas(1800, 1080)
    owner = Box(70, 150, 200, 105)
    seeker = Box(70, 760, 200, 105)
    p51 = Box(380, 130, 245, 120)
    p52 = Box(380, 745, 245, 120)
    p53 = Box(760, 435, 260, 125)
    p54 = Box(1120, 435, 260, 125)
    p55 = Box(1120, 745, 260, 120)
    d4 = Box(760, 150, 300, 60)
    d3 = Box(1120, 150, 290, 60)
    d5 = Box(1465, 430, 270, 60)
    d1 = Box(1465, 725, 270, 60)
    d7 = Box(1465, 870, 270, 60)

    c.entity(owner, "Seat Owner")
    c.entity(seeker, "Queue Student")
    c.process(p51, "5.1", "Receive Owner\nConfirmation")
    c.process(p52, "5.2", "Receive Queue\nStudent Confirmation")
    c.process(p53, "5.3", "Match Handover\nEvidence")
    c.process(p54, "5.4", "Transfer Seat\nSession")
    c.process(p55, "5.5", "Update Profile\nand Alerts")
    c.datastore(d4, "D4", "Release /\nQueue Records")
    c.datastore(d3, "D3", "Seat\nSessions")
    c.datastore(d5, "D5", "Handover\nRecords")
    c.datastore(d1, "D1", "Users /\nProfiles")
    c.datastore(d7, "D7", "Notifications")

    c.arrow([(270, 185), (380, 185)], "owner confirms\nleaving seat", (315, 145))
    c.arrow([(270, 795), (380, 795)], "student confirms\narrival", (315, 760))
    c.arrow([d4.bottom, (910, 335), p53.top], "accepted release\nand queue entry", (910, 310))
    c.arrow([(625, 180), (690, 180), (760, 465)], "owner evidence", (695, 315))
    c.arrow([(625, 805), (690, 805), (760, 525)], "student evidence", (695, 665))
    c.arrow([p53.right, p54.left], "matched handover", (1070, 470))
    c.arrow([d3.bottom, (1250, 335), p54.top], "current seat\nsession", (1285, 310))
    c.arrow([p54.right, d5.left], "completed handover", (1425, 455))
    c.arrow([p54.bottom, p55.top], "new seat owner", (1250, 650))
    c.arrow([p55.right, d1.left], "profile statistics", (1425, 760))
    c.arrow([p55.right, d7.left], "handover alerts", (1425, 880))
    c.arrow([p55.left, (720, 955), (30, 955), (30, 815), seeker.left], "handover result", (500, 935))
    c.arrow([p55.left, (720, 980), (30, 980), (30, 205), owner.left], "completion notice", (165, 530))

    c.save(OUT_DIR / "easystudy-dfd-level1-confirm-handover-example-style.png")
    return OUT_DIR / "easystudy-dfd-level1-confirm-handover-example-style.png"


def main() -> None:
    for path in (draw_context(), draw_level0(), draw_level1()):
        print(path)


if __name__ == "__main__":
    main()
