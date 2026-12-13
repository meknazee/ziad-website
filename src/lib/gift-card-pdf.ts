import { jsPDF } from "jspdf";
import QRCode from "qrcode";
import { CAL_URL } from "./cal";
import { describeLessons } from "./gift-cards";

export type GiftCardPdfData = {
  /** the email the player books with — how coach z matches a booking to the card */
  playerEmail: string;
  playerName: string;
  buyerName: string;
  note: string;
  lessonType: string;
  lessonCount: number;
};

const COURT: [number, number, number] = [40, 83, 65];
const CLAY: [number, number, number] = [218, 104, 47];
const PAPER: [number, number, number] = [250, 248, 243];
const INK: [number, number, number] = [30, 41, 36];
const MUTED: [number, number, number] = [98, 110, 104];

const snowflake = (doc: jsPDF, x: number, y: number, r: number) => {
  doc.setLineWidth(r / 9);
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const ex = x + Math.cos(a) * r;
    const ey = y + Math.sin(a) * r;
    doc.line(x, y, ex, ey);
    // two small branches near the tip of each arm
    const bx = x + Math.cos(a) * r * 0.62;
    const by = y + Math.sin(a) * r * 0.62;
    for (const side of [-1, 1]) {
      const b = a + (side * Math.PI) / 4;
      doc.line(bx, by, bx + Math.cos(b) * r * 0.3, by + Math.sin(b) * r * 0.3);
    }
  }
};

const tennisBall = (doc: jsPDF, x: number, y: number, r: number) => {
  doc.setFillColor(214, 226, 92);
  doc.circle(x, y, r, "F");
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(r / 7);
  // the two seams, drawn as short arcs of bezier curves
  doc.lines([[r * 0.45, r * 0.55, r * 0.45, r * 1.1, 0, r * 1.64]], x - r * 0.62, y - r * 0.82, [1, 1], "S");
  doc.lines([[-r * 0.45, r * 0.55, -r * 0.45, r * 1.1, 0, r * 1.64]], x + r * 0.62, y - r * 0.82, [1, 1], "S");
};

/** a festive one-page gift card, us letter landscape, ready to print */
export const buildGiftCardPdf = (d: GiftCardPdfData): jsPDF => {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "letter" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const cx = W / 2;

  // paper + frame
  doc.setFillColor(...PAPER);
  doc.rect(0, 0, W, H, "F");
  doc.setFillColor(...COURT);
  doc.roundedRect(28, 28, W - 56, H - 56, 18, 18, "F");
  doc.setFillColor(...PAPER);
  doc.roundedRect(42, 42, W - 84, H - 84, 10, 10, "F");
  doc.setDrawColor(...CLAY);
  doc.setLineWidth(1.2);
  doc.roundedRect(52, 52, W - 104, H - 104, 6, 6, "S");

  // festive corners
  doc.setDrawColor(...COURT);
  snowflake(doc, 98, 100, 22);
  snowflake(doc, W - 98, H - 100, 22);
  doc.setDrawColor(...CLAY);
  snowflake(doc, 142, 76, 9);
  snowflake(doc, 76, 146, 11);
  snowflake(doc, W - 142, H - 76, 9);
  snowflake(doc, W - 76, H - 146, 11);
  tennisBall(doc, W - 100, 100, 20);
  tennisBall(doc, 100, H - 100, 20);

  // heading
  doc.setTextColor(...CLAY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("holiday gift card  ·  coach z tennis", cx, 104, { align: "center", charSpace: 2.5 });

  doc.setTextColor(...MUTED);
  doc.setFont("times", "italic");
  doc.setFontSize(18);
  doc.text("a gift of tennis for", cx, 146, { align: "center" });

  // player name, shrunk to fit
  doc.setTextColor(...COURT);
  doc.setFont("times", "bolditalic");
  let nameSize = 54;
  doc.setFontSize(nameSize);
  while (doc.getTextWidth(d.playerName) > W - 280 && nameSize > 24) {
    nameSize -= 2;
    doc.setFontSize(nameSize);
  }
  doc.text(d.playerName, cx, 204, { align: "center" });

  doc.setDrawColor(...CLAY);
  doc.setLineWidth(1.5);
  doc.line(cx - 40, 224, cx + 40, 224);

  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text(describeLessons(d.lessonType, d.lessonCount), cx, 258, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...MUTED);
  doc.text("with coach z  ·  mclean, tysons corner and greater dc area", cx, 277, { align: "center" });

  // personal note
  let y = 310;
  if (d.note) {
    doc.setFont("times", "italic");
    doc.setFontSize(15);
    doc.setTextColor(...INK);
    const lines = doc.splitTextToSize(`"${d.note}"`, 440).slice(0, 3);
    doc.text(lines, cx, y, { align: "center", lineHeightFactor: 1.25 });
    y += lines.length * 19;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...MUTED);
    doc.text(`— from ${d.buyerName}`, cx, y + 2, { align: "center" });
  } else {
    doc.setFont("times", "italic");
    doc.setFontSize(15);
    doc.setTextColor(...MUTED);
    doc.text(`with love from ${d.buyerName}`, cx, y + 10, { align: "center" });
  }

  // the email the player books with
  const boxW = 380;
  const boxY = 398;
  doc.setFillColor(...COURT);
  doc.roundedRect(cx - boxW / 2, boxY, boxW, 62, 8, 8, "F");
  doc.setTextColor(...PAPER);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("book with this email", cx, boxY + 19, { align: "center", charSpace: 2 });
  doc.setFont("helvetica", "bold");
  let emailSize = 20;
  doc.setFontSize(emailSize);
  while (doc.getTextWidth(d.playerEmail) > boxW - 32 && emailSize > 8) {
    emailSize -= 1;
    doc.setFontSize(emailSize);
  }
  doc.text(d.playerEmail, cx, boxY + 45, { align: "center" });

  // vector QR with a four-module quiet zone, crisp at any print resolution
  const qr = QRCode.create(CAL_URL, { errorCorrectionLevel: "M" });
  const qrX = 626;
  const qrY = 466;
  const qrSize = 70;
  const cell = qrSize / (qr.modules.size + 8);
  doc.setFillColor(255, 255, 255);
  doc.rect(qrX, qrY, qrSize, qrSize, "F");
  doc.setFillColor(...INK);
  for (let row = 0; row < qr.modules.size; row++) {
    for (let col = 0; col < qr.modules.size; col++) {
      if (qr.modules.get(row, col)) {
        doc.rect(qrX + (col + 4) * cell, qrY + (row + 4) * cell, cell, cell, "F");
      }
    }
  }
  doc.link(qrX, qrY, qrSize, qrSize, { url: CAL_URL });

  // a clickable booking link alongside short print-friendly instructions
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("how to book your lessons", 150, 480);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.textWithLink(`1. visit ${CAL_URL.replace("https://", "")} or scan the qr code.`, 150, 497, { url: CAL_URL });
  doc.text("2. choose your lesson type, then an available date and time.", 150, 513);
  doc.text("3. use the email above and complete your booking.", 150, 529);
  doc.setFontSize(9);
  doc.text("lessons only  ·  coachziad.com  ·  contactme@coachziad.com", cx, 540, { align: "center" });
  doc.setFont("times", "bolditalic");
  doc.setFontSize(13);
  doc.setTextColor(...COURT);
  doc.text("see you on the court!", cx, 556, { align: "center" });

  return doc;
};
