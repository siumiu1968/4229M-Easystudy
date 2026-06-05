#!/usr/bin/env python3
"""Generate draw.io XML sources for import into Visual Paradigm Online.

The report should use images exported from VP Online. These draw.io files are
only an import bridge so the VP project can be recreated and edited.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "visual-paradigm" / "source"


@dataclass
class Cell:
    id: str
    value: str = ""
    style: str = ""
    vertex: bool = False
    edge: bool = False
    parent: str = "1"
    source: str | None = None
    target: str | None = None
    x: float | None = None
    y: float | None = None
    w: float | None = None
    h: float | None = None
    points: list[tuple[float, float]] = field(default_factory=list)

    def to_xml(self) -> str:
        attrs = [f'id="{escape(self.id)}"']
        if self.value:
            attrs.append(f"value={quoteattr(self.value)}")
        if self.style:
            attrs.append(f'style="{escape(self.style)}"')
        if self.vertex:
            attrs.append('vertex="1"')
        if self.edge:
            attrs.append('edge="1"')
        attrs.append(f'parent="{escape(self.parent)}"')
        if self.source:
            attrs.append(f'source="{escape(self.source)}"')
        if self.target:
            attrs.append(f'target="{escape(self.target)}"')

        if self.vertex:
            geom = f'<mxGeometry x="{self.x:g}" y="{self.y:g}" width="{self.w:g}" height="{self.h:g}" as="geometry" />'
        elif self.edge:
            pts = ""
            if self.points:
                pts = '<Array as="points">' + "".join(
                    f'<mxPoint x="{x:g}" y="{y:g}" />' for x, y in self.points
                ) + "</Array>"
            geom = f'<mxGeometry relative="1" as="geometry">{pts}</mxGeometry>'
        else:
            geom = ""
        return f'<mxCell {" ".join(attrs)}>{geom}</mxCell>'


class Diagram:
    def __init__(self, name: str, width: int = 1600, height: int = 950):
        self.name = name
        self.width = width
        self.height = height
        self.cells: list[Cell] = []
        self.n = 2

    def _id(self, prefix: str) -> str:
        value = f"{prefix}{self.n}"
        self.n += 1
        return value

    def text(self, label: str, x: float, y: float, w: float, h: float, size: int = 22, bold: bool = False, color: str = "#064E8C") -> str:
        cid = self._id("t")
        weight = "fontStyle=1;" if bold else ""
        self.cells.append(Cell(
            cid,
            label,
            f"text;html=1;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;whiteSpace=wrap;rounded=0;fontSize={size};fontColor={color};{weight}",
            vertex=True,
            x=x,
            y=y,
            w=w,
            h=h,
        ))
        return cid

    def box(self, label: str, x: float, y: float, w: float, h: float, *, fill: str = "#ffffff", stroke: str = "#94A3B8", rounded: bool = True, size: int = 16, bold: bool = True) -> str:
        cid = self._id("b")
        round_style = "rounded=1;arcSize=12;" if rounded else "rounded=0;"
        weight = "fontStyle=1;" if bold else ""
        self.cells.append(Cell(
            cid,
            label.replace("\n", "<br>"),
            f"{round_style}whiteSpace=wrap;html=1;fillColor={fill};strokeColor={stroke};strokeWidth=2;fontSize={size};fontColor=#14233B;align=center;verticalAlign=middle;spacing=8;{weight}",
            vertex=True,
            x=x,
            y=y,
            w=w,
            h=h,
        ))
        return cid

    def entity(self, label: str, x: float, y: float, w: float, h: float) -> str:
        return self.box(label, x, y, w, h, fill="#FFF2A8", stroke="#000000", rounded=False, size=16, bold=False)

    def process(self, number: str, label: str, x: float, y: float, w: float, h: float) -> str:
        return self.box(f"{number}. {label}", x, y, w, h, fill="#FFF2A8", stroke="#000000", rounded=True, size=16, bold=False)

    def store(self, store_id: str, label: str, x: float, y: float, w: float, h: float) -> str:
        gid = self._id("s")
        self.cells.append(Cell(
            gid,
            f"{store_id}  {label}",
            "shape=partialRectangle;right=0;whiteSpace=wrap;html=1;fillColor=#FFF2A8;strokeColor=#000000;strokeWidth=2;fontSize=16;fontColor=#000000;align=center;verticalAlign=middle;spacingLeft=22;",
            vertex=True,
            x=x,
            y=y,
            w=w,
            h=h,
        ))
        return gid

    def arrow(self, label: str, source: str, target: str, points: list[tuple[float, float]] | None = None) -> str:
        cid = self._id("e")
        self.cells.append(Cell(
            cid,
            label,
            "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;strokeColor=#000000;strokeWidth=2;fontSize=12;fontColor=#111111;labelBackgroundColor=#FFFFFF;",
            edge=True,
            source=source,
            target=target,
            points=points or [],
        ))
        return cid

    def xml(self) -> str:
        body = "\n".join(cell.to_xml() for cell in self.cells)
        return f'''<mxfile host="app.diagrams.net" modified="2026-06-05T00:00:00.000Z" agent="Codex" version="24.7.17" type="device">
  <diagram id="{escape(self.name.lower().replace(" ", "-"))}" name="{escape(self.name)}">
    <mxGraphModel dx="1600" dy="950" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{self.width}" pageHeight="{self.height}" math="0" shadow="0">
      <root>
        <mxCell id="0" />
        <mxCell id="1" parent="0" />
        {body}
      </root>
    </mxGraphModel>
  </diagram>
</mxfile>
'''


def build_erd() -> Diagram:
    d = Diagram("EasyStudy ERD")
    d.text("EasyStudy Entity Relationship Diagram", 60, 40, 900, 50, 26, True)
    boxes = {
        "USER": (70, 135, 310, 150, "USER<br><font style=\"font-size: 12px\">user_id, name, email<br>trust_score, role</font>"),
        "ROOM": (640, 135, 310, 150, "ROOM<br><font style=\"font-size: 12px\">room_id, name, district<br>occupancy, address</font>"),
        "SEAT": (1210, 135, 310, 150, "SEAT<br><font style=\"font-size: 12px\">seat_id, room_id<br>zone, label, status</font>"),
        "SEAT_SESSION": (70, 410, 310, 160, "SEAT_SESSION<br><font style=\"font-size: 12px\">session_id, user_id<br>seat_id, verification</font>"),
        "RELEASE": (450, 410, 310, 160, "RELEASE<br><font style=\"font-size: 12px\">release_id, session_id<br>status, expires_at</font>"),
        "QUEUE_ENTRY": (830, 410, 310, 160, "QUEUE_ENTRY<br><font style=\"font-size: 12px\">queue_id, release_id<br>user_id, position</font>"),
        "HANDOVER": (1210, 410, 310, 160, "HANDOVER<br><font style=\"font-size: 12px\">handover_id, queue_id<br>confirmed_at, result</font>"),
        "NOTIFICATION": (260, 705, 310, 155, "NOTIFICATION<br><font style=\"font-size: 12px\">notification_id, user_id<br>type, read_state</font>"),
        "AVAILABILITY_REPORT": (930, 705, 310, 155, "AVAILABILITY_REPORT<br><font style=\"font-size: 12px\">report_id, user_id<br>room_id, level</font>"),
    }
    ids = {key: d.box(value, x, y, w, h, fill="#FFFFFF", size=16) for key, (x, y, w, h, value) in boxes.items()}
    d.arrow("searches", ids["USER"], ids["ROOM"])
    d.arrow("contains", ids["ROOM"], ids["SEAT"])
    d.arrow("creates", ids["USER"], ids["SEAT_SESSION"])
    d.arrow("opens", ids["SEAT_SESSION"], ids["RELEASE"])
    d.arrow("queues", ids["RELEASE"], ids["QUEUE_ENTRY"])
    d.arrow("confirms", ids["QUEUE_ENTRY"], ids["HANDOVER"])
    d.arrow("receives", ids["SEAT_SESSION"], ids["NOTIFICATION"])
    d.arrow("reports", ids["QUEUE_ENTRY"], ids["AVAILABILITY_REPORT"])
    return d


def build_context() -> Diagram:
    d = Diagram("EasyStudy DFD Context")
    d.text("DFD Context Diagram", 60, 40, 700, 50, 26, True)
    student = d.box("Student User", 70, 350, 320, 210, fill="#FFFFFF")
    system = d.box("EasyStudy System", 625, 330, 350, 260, fill="#E0F2FE", stroke="#0EA5E9")
    auth = d.box("Firebase Auth", 1210, 145, 320, 190, fill="#FFFFFF")
    store = d.box("Local JSON /<br>Firestore", 1210, 405, 320, 190, fill="#FFFFFF")
    library = d.box("Public Library Room<br>Data", 1210, 665, 320, 190, fill="#FFFFFF")
    d.arrow("search, queue, report", student, system)
    d.arrow("room status, alerts", system, student)
    d.arrow("sign-in token", system, auth)
    d.arrow("read/write state", system, store)
    d.arrow("room metadata", system, library)
    return d


def build_level0() -> Diagram:
    d = Diagram("EasyStudy DFD Level 0")
    student = d.entity("Student User", 55, 395, 190, 105)
    auth = d.entity("Firebase Auth", 55, 90, 190, 105)
    p1 = d.process("1", "Authenticate User", 470, 80, 250, 130)
    p2 = d.process("2", "Search / Register Seat", 470, 275, 250, 145)
    p3 = d.process("3", "Release / Queue Seat", 470, 520, 250, 145)
    p4 = d.process("4", "Confirm Handover / Update Profile", 470, 750, 250, 145)
    d1 = d.store("D1", "Room Catalog", 1120, 280, 390, 90)
    d2 = d.store("D2", "Seat Sessions", 1120, 420, 390, 90)
    d3 = d.store("D3", "Queue Records", 1120, 565, 390, 90)
    d4 = d.store("D4", "User Profile", 1120, 760, 390, 90)
    d.arrow("Google sign-in request", auth, p1)
    d.arrow("ID token", p1, auth)
    d.arrow("authenticated user", p1, p2)
    d.arrow("search / seat details", student, p2)
    d.arrow("room availability", p2, d1)
    d.arrow("seat session", p2, d2)
    d.arrow("room status", p2, student)
    d.arrow("release / queue request", student, p3)
    d.arrow("queue record", p3, d3)
    d.arrow("accepted offer", p3, p4)
    d.arrow("handover confirmation", student, p4)
    d.arrow("profile / progress data", p4, d4)
    d.arrow("notification", p4, student)
    return d


def build_level1() -> Diagram:
    d = Diagram("EasyStudy DFD Level 1 Handover")
    d.text("DFD Level 1 Diagram: Seat Handover", 60, 40, 900, 50, 26, True)
    owner = d.box("Seat Owner", 70, 175, 290, 170, fill="#FFFFFF")
    queue = d.box("Queue Student", 70, 595, 290, 170, fill="#FFFFFF")
    p1 = d.process("1", "Register Current Seat", 485, 145, 320, 170)
    p2 = d.process("2", "Release Seat", 485, 375, 320, 170)
    p3 = d.process("3", "Join / Accept Queue", 485, 615, 320, 170)
    p4 = d.process("4", "Confirm Handover", 930, 315, 320, 190)
    p5 = d.process("5", "Update Profile", 930, 615, 320, 170)
    notif = d.box("Notifications", 1325, 315, 215, 190, fill="#FFFFFF")
    handovers = d.store("D4", "Handovers Store", 1325, 615, 215, 170)
    d.arrow("seat details", owner, p1)
    d.arrow("active session", p1, p2)
    d.arrow("accept offer", queue, p3)
    d.arrow("release offer", p2, p4)
    d.arrow("queue acceptance", p3, p4)
    d.arrow("completed", p4, p5)
    d.arrow("alert", p4, notif)
    d.arrow("record", p5, handovers)
    return d


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    diagrams = {
        "easystudy-erd.drawio": build_erd(),
        "easystudy-dfd-context.drawio": build_context(),
        "easystudy-dfd-level0.drawio": build_level0(),
        "easystudy-dfd-level1-handover.drawio": build_level1(),
    }
    for filename, diagram in diagrams.items():
        (OUT / filename).write_text(diagram.xml(), encoding="utf-8")

    multi = '<mxfile host="app.diagrams.net" modified="2026-06-05T00:00:00.000Z" agent="Codex" version="24.7.17" type="device">\n'
    for diagram in diagrams.values():
        page = diagram.xml().split("<diagram", 1)[1].rsplit("</diagram>", 1)[0]
        multi += "  <diagram" + page + "</diagram>\n"
    multi += "</mxfile>\n"
    (OUT / "easystudy-vp-diagrams.drawio").write_text(multi, encoding="utf-8")


if __name__ == "__main__":
    main()
