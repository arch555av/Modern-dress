"""
generate_pdf_report.py
Generates an academic-grade, publication-ready PDF Project Report for:
Candidate: Avnish Pandey (B2455R101A1025)
Project: Modern Dress 2.0 (AI-Based Virtual Dress Try-On and 3D Fashion Styling System)
Institution: AKS University, Satna (B.Tech CSE AI/ML 5th Sem)
Guide: Mr. Anmol Dubey (IBM Expert)
HOD: Dr. Chandra Shekhar Gautam
"""

import os
import re
import subprocess
import shutil
import markdown

PROJECT_ROOT = r"e:\Modern Dress"
MD_PATH = os.path.join(PROJECT_ROOT, "PROJECT_REPORT_AVNISH_PANDEY.md")
HTML_PATH = os.path.join(PROJECT_ROOT, "report_printable.html")
PDF_OUT_ROOT = os.path.join(PROJECT_ROOT, "Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf")
PDF_OUT_PUBLIC = os.path.join(PROJECT_ROOT, "frontend", "public", "Modern_Dress_2_0_Project_Report_Avnish_Pandey.pdf")
EDGE_EXE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

SVG_BLOCK_DIAGRAM = """
<div class="diagram-container">
  <div class="diagram-title">Figure 9.1: High-Level System Architecture and Layer Topology</div>
  <svg viewBox="0 0 850 420" width="100%" height="400" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <rect width="850" height="420" fill="#fcfcfc" stroke="#d4d4d8" stroke-width="1.5" rx="8"/>
    
    <!-- Client Layer -->
    <rect x="25" y="25" width="230" height="370" fill="#f4f4f5" stroke="#71717a" stroke-width="1.5" rx="6"/>
    <text x="140" y="55" font-size="14" font-weight="bold" text-anchor="middle" fill="#18181b">CLIENT TIER</text>
    <text x="140" y="72" font-size="11" text-anchor="middle" fill="#71717a">React 18 + TypeScript + Vite</text>
    
    <rect x="40" y="90" width="200" height="55" fill="#ffffff" stroke="#a1a1aa" rx="4"/>
    <text x="140" y="115" font-size="12" font-weight="bold" text-anchor="middle" fill="#27272a">Photo Try-On Studio</text>
    <text x="140" y="132" font-size="10" text-anchor="middle" fill="#71717a">Canvas Compositor + Wipe Slider</text>
    
    <rect x="40" y="160" width="200" height="55" fill="#ffffff" stroke="#a1a1aa" rx="4"/>
    <text x="140" y="185" font-size="12" font-weight="bold" text-anchor="middle" fill="#27272a">3D Mesh Atelier</text>
    <text x="140" y="202" font-size="10" text-anchor="middle" fill="#71717a">Three.js / WebGL / Orbit Controls</text>
    
    <rect x="40" y="230" width="200" height="55" fill="#ffffff" stroke="#a1a1aa" rx="4"/>
    <text x="140" y="255" font-size="12" font-weight="bold" text-anchor="middle" fill="#27272a">Live Camera Mirror</text>
    <text x="140" y="272" font-size="10" text-anchor="middle" fill="#71717a">WebRTC 30 FPS Stream + AR</text>

    <rect x="40" y="300" width="200" height="55" fill="#ffffff" stroke="#a1a1aa" rx="4"/>
    <text x="140" y="325" font-size="12" font-weight="bold" text-anchor="middle" fill="#27272a">Catalog & Wardrobe</text>
    <text x="140" y="342" font-size="10" text-anchor="middle" fill="#71717a">Multi-Layer Stacking + Filters</text>

    <!-- Arrows to Gateway -->
    <path d="M 255 210 L 305 210" stroke="#b45309" stroke-width="2.5" marker-end="url(#arrow)" fill="none"/>
    <text x="280" y="200" font-size="10" font-weight="bold" text-anchor="middle" fill="#b45309">HTTPS/WSS</text>

    <!-- Gateway & Services Layer -->
    <rect x="310" y="25" width="260" height="370" fill="#fdfbf7" stroke="#d97706" stroke-width="1.5" rx="6"/>
    <text x="440" y="55" font-size="14" font-weight="bold" text-anchor="middle" fill="#78350f">API & SERVICE TIER</text>
    <text x="440" y="72" font-size="11" text-anchor="middle" fill="#92400e">Python 3.12 + FastAPI Async</text>

    <rect x="325" y="90" width="230" height="48" fill="#ffffff" stroke="#f59e0b" rx="4"/>
    <text x="440" y="112" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">Security & Token Auth</text>
    <text x="440" y="127" font-size="10" text-anchor="middle" fill="#92400e">JWT Bearer + Bcrypt + Rate Limit</text>

    <rect x="325" y="150" width="230" height="48" fill="#ffffff" stroke="#f59e0b" rx="4"/>
    <text x="440" y="172" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">Media Validation & Pillow</text>
    <text x="440" y="187" font-size="10" text-anchor="middle" fill="#92400e">Magic-byte checks + Normalization</text>

    <rect x="325" y="210" width="230" height="48" fill="#ffffff" stroke="#f59e0b" rx="4"/>
    <text x="440" y="232" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">MediaPipe Pose Estimator</text>
    <text x="440" y="247" font-size="10" text-anchor="middle" fill="#92400e">33 Landmarks + Suitability Scorer</text>

    <rect x="325" y="270" width="230" height="48" fill="#ffffff" stroke="#f59e0b" rx="4"/>
    <text x="440" y="292" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">Try-On State Machine</text>
    <text x="440" y="307" font-size="10" text-anchor="middle" fill="#92400e">8-State Transition Scheduler</text>

    <rect x="325" y="330" width="230" height="48" fill="#ffffff" stroke="#f59e0b" rx="4"/>
    <text x="440" y="352" font-size="12" font-weight="bold" text-anchor="middle" fill="#78350f">Recommendation Engine</text>
    <text x="440" y="367" font-size="10" text-anchor="middle" fill="#92400e">Content-Based Style Harmonization</text>

    <!-- Arrows to Storage -->
    <path d="M 570 210 L 615 210" stroke="#059669" stroke-width="2.5" marker-end="url(#arrow-green)" fill="none"/>

    <!-- Storage Layer -->
    <rect x="620" y="25" width="205" height="370" fill="#f0fdf4" stroke="#059669" stroke-width="1.5" rx="6"/>
    <text x="722" y="55" font-size="14" font-weight="bold" text-anchor="middle" fill="#065f46">DATA PERSISTENCE</text>
    <text x="722" y="72" font-size="11" text-anchor="middle" fill="#047857">Secure Storage Engines</text>

    <rect x="635" y="100" width="175" height="70" fill="#ffffff" stroke="#10b981" rx="4"/>
    <text x="722" y="128" font-size="12" font-weight="bold" text-anchor="middle" fill="#065f46">Relational Database</text>
    <text x="722" y="145" font-size="10" text-anchor="middle" fill="#047857">SQLAlchemy 2.0 Async</text>
    <text x="722" y="160" font-size="9" text-anchor="middle" fill="#6b7280">Users, Garments, Outfits</text>

    <rect x="635" y="190" width="175" height="70" fill="#ffffff" stroke="#10b981" rx="4"/>
    <text x="722" y="218" font-size="12" font-weight="bold" text-anchor="middle" fill="#065f46">Redis Cache & Queue</text>
    <text x="722" y="235" font-size="10" text-anchor="middle" fill="#047857">Distributed Task Runner</text>
    <text x="722" y="250" font-size="9" text-anchor="middle" fill="#6b7280">Rate Limiting + Job IDs</text>

    <rect x="635" y="280" width="175" height="70" fill="#ffffff" stroke="#10b981" rx="4"/>
    <text x="722" y="308" font-size="12" font-weight="bold" text-anchor="middle" fill="#065f46">MinIO Object Store</text>
    <text x="722" y="325" font-size="10" text-anchor="middle" fill="#047857">S3-Compatible Buckets</text>
    <text x="722" y="340" font-size="9" text-anchor="middle" fill="#6b7280">High-Res Media & Masks</text>

    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#b45309"/>
      </marker>
      <marker id="arrow-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#059669"/>
      </marker>
    </defs>
  </svg>
</div>
"""

SVG_DFD_0 = """
<div class="diagram-container">
  <div class="diagram-title">Figure 10.1: Data Flow Diagram (Level 0 - Context Diagram)</div>
  <svg viewBox="0 0 800 240" width="100%" height="220" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <rect width="800" height="240" fill="#fafafa" stroke="#e4e4e7" rx="8"/>
    
    <!-- User Entity -->
    <rect x="40" y="70" width="140" height="90" fill="#ffffff" stroke="#2563eb" stroke-width="2" rx="6"/>
    <text x="110" y="112" font-size="13" font-weight="bold" text-anchor="middle" fill="#1e40af">USER / SHOPPER</text>
    <text x="110" y="130" font-size="10" text-anchor="middle" fill="#64748b">(Web / Mobile Browser)</text>

    <!-- Central Process -->
    <circle cx="400" cy="115" r="75" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/>
    <text x="400" y="105" font-size="14" font-weight="bold" text-anchor="middle" fill="#92400e">0.0</text>
    <text x="400" y="122" font-size="13" font-weight="bold" text-anchor="middle" fill="#78350f">MODERN DRESS 2.0</text>
    <text x="400" y="138" font-size="10" text-anchor="middle" fill="#92400e">AI Virtual Fitting System</text>

    <!-- Admin Entity -->
    <rect x="620" y="70" width="140" height="90" fill="#ffffff" stroke="#475569" stroke-width="2" rx="6"/>
    <text x="690" y="112" font-size="13" font-weight="bold" text-anchor="middle" fill="#1e293b">SYSTEM ADMIN</text>
    <text x="690" y="130" font-size="10" text-anchor="middle" fill="#64748b">(Fashion Atelier)</text>

    <!-- Data Flows -->
    <path d="M 180 95 L 325 95" stroke="#2563eb" stroke-width="2" marker-end="url(#arrow-blue)"/>
    <text x="250" y="88" font-size="9" text-anchor="middle" fill="#1e40af">Portrait Photo, Garment Selection</text>

    <path d="M 325 135 L 180 135" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green-2)"/>
    <text x="250" y="152" font-size="9" text-anchor="middle" fill="#065f46">Virtual Try-On Result, 3D Mesh, Outfits</text>

    <path d="M 620 95 L 475 95" stroke="#475569" stroke-width="2" marker-end="url(#arrow-gray)"/>
    <text x="548" y="88" font-size="9" text-anchor="middle" fill="#334155">Catalog Updates, Garment Assets</text>

    <path d="M 475 135 L 620 135" stroke="#d97706" stroke-width="2" marker-end="url(#arrow-amber)"/>
    <text x="548" y="152" font-size="9" text-anchor="middle" fill="#92400e">Audit Logs, System Metrics, Jobs</text>

    <defs>
      <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#2563eb"/>
      </marker>
      <marker id="arrow-green-2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#059669"/>
      </marker>
      <marker id="arrow-gray" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569"/>
      </marker>
      <marker id="arrow-amber" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#d97706"/>
      </marker>
    </defs>
  </svg>
</div>
"""

SVG_STATE_MACHINE = """
<div class="diagram-container">
  <div class="diagram-title">Figure 12.1: Finite State Machine (TryOnJob Asynchronous Lifecycle)</div>
  <svg viewBox="0 0 820 140" width="100%" height="130" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
    <rect width="820" height="140" fill="#ffffff" stroke="#e4e4e7" rx="8"/>
    
    <!-- State Nodes -->
    <rect x="20" y="45" width="95" height="45" fill="#f4f4f5" stroke="#71717a" stroke-width="1.5" rx="4"/>
    <text x="67" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="#27272a">CREATED</text>

    <rect x="150" y="45" width="95" height="45" fill="#fef3c7" stroke="#d97706" stroke-width="1.5" rx="4"/>
    <text x="197" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="#78350f">QUEUED</text>

    <rect x="280" y="45" width="115" height="45" fill="#e0e7ff" stroke="#4f46e5" stroke-width="1.5" rx="4"/>
    <text x="337" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="#312e81">PREPROCESSING</text>

    <rect x="430" y="45" width="110" height="45" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.5" rx="4"/>
    <text x="485" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="#4c1d95">PROCESSING</text>

    <rect x="575" y="45" width="125" height="45" fill="#fce7f3" stroke="#db2777" stroke-width="1.5" rx="4"/>
    <text x="637" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="#831843">POSTPROCESSING</text>

    <rect x="735" y="45" width="70" height="45" fill="#dcfce7" stroke="#16a34a" stroke-width="2" rx="4"/>
    <text x="770" y="72" font-size="11" font-weight="bold" text-anchor="middle" fill="#14532d">SUCCESS</text>

    <!-- Transition Arrows -->
    <path d="M 115 67 L 150 67" stroke="#a1a1aa" stroke-width="2" marker-end="url(#sm-arrow)"/>
    <path d="M 245 67 L 280 67" stroke="#a1a1aa" stroke-width="2" marker-end="url(#sm-arrow)"/>
    <path d="M 395 67 L 430 67" stroke="#a1a1aa" stroke-width="2" marker-end="url(#sm-arrow)"/>
    <path d="M 540 67 L 575 67" stroke="#a1a1aa" stroke-width="2" marker-end="url(#sm-arrow)"/>
    <path d="M 700 67 L 735 67" stroke="#a1a1aa" stroke-width="2" marker-end="url(#sm-arrow)"/>

    <defs>
      <marker id="sm-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#71717a"/>
      </marker>
    </defs>
  </svg>
</div>
"""

CSS_STYLES = """
@page {
  size: A4;
  margin: 25mm 20mm 25mm 25mm;
  @bottom-right {
    content: "Page " counter(page);
    font-family: "Times New Roman", Times, serif;
    font-size: 10pt;
    color: #555555;
  }
  @bottom-left {
    content: "Modern Dress 2.0 — AKS University Project Report (Avnish Pandey)";
    font-family: "Times New Roman", Times, serif;
    font-size: 9pt;
    color: #777777;
  }
}

body {
  font-family: "Times New Roman", Times, serif;
  font-size: 11.5pt;
  line-height: 1.5;
  color: #111111;
  text-align: justify;
}

h1, h2, h3, h4 {
  font-family: "Times New Roman", Times, serif;
  color: #000000;
  font-weight: bold;
}

h1 {
  font-size: 18pt;
  text-align: center;
  text-transform: uppercase;
  margin-top: 20pt;
  margin-bottom: 12pt;
  border-bottom: 2pt solid #000000;
  padding-bottom: 6pt;
}

h2 {
  font-size: 14pt;
  margin-top: 18pt;
  margin-bottom: 8pt;
  border-bottom: 1pt solid #444444;
  padding-bottom: 3pt;
}

h3 {
  font-size: 12pt;
  margin-top: 12pt;
  margin-bottom: 6pt;
}

p {
  margin-bottom: 8pt;
  text-indent: 0pt;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10pt;
  margin-bottom: 14pt;
  font-size: 10pt;
  page-break-inside: avoid;
}

th, td {
  border: 1pt solid #333333;
  padding: 5pt 7pt;
  text-align: left;
}

th {
  background-color: #f2f2f2;
  font-weight: bold;
}

pre, code {
  font-family: "Courier New", Courier, monospace;
  font-size: 9.5pt;
}

pre {
  background-color: #f8f8f8;
  border: 1pt solid #cccccc;
  border-left: 3pt solid #b45309;
  padding: 8pt;
  overflow-x: auto;
  white-space: pre-wrap;
  page-break-inside: avoid;
  margin: 10pt 0;
}

.page-break {
  page-break-after: always;
  clear: both;
}

.cover-container {
  text-align: center;
  padding-top: 30pt;
}

.cover-title {
  font-size: 22pt;
  font-weight: bold;
  letter-spacing: 0.5pt;
  margin-top: 15pt;
  margin-bottom: 15pt;
}

.cover-subtitle {
  font-size: 13pt;
  font-style: italic;
  margin-bottom: 25pt;
}

.cover-box {
  border: 2pt double #000000;
  padding: 25pt;
  margin: 20pt 0;
}

.signature-table {
  width: 100%;
  border: none;
  margin-top: 40pt;
}

.signature-table td {
  border: none;
  text-align: center;
  vertical-align: top;
  padding: 10pt;
}

.diagram-container {
  margin: 16pt 0;
  text-align: center;
  page-break-inside: avoid;
}

.diagram-title {
  font-size: 10pt;
  font-weight: bold;
  font-style: italic;
  margin-top: 6pt;
  text-align: center;
}

.abstract-box {
  background-color: #fafafa;
  border: 1pt solid #dddddd;
  padding: 12pt;
  margin: 14pt 0;
  border-radius: 4pt;
}
"""

def generate_pdf_report():
    print("[1/5] Reading Markdown report source...")
    with open(MD_PATH, "r", encoding="utf-8") as f:
        md_content = f.read()

    # Preprocess markdown to insert SVGs at corresponding diagram sections
    print("[2/5] Injecting architectural SVG diagrams...")
    md_content = md_content.replace(
        "```\n+-------------------------------------------------------------+\n|                     PRESENTATION TIER",
        SVG_BLOCK_DIAGRAM + "\n\n```\n+-------------------------------------------------------------+\n|                     PRESENTATION TIER"
    )
    
    md_content = md_content.replace(
        "```\n+-----------------------+              +-----------------------+",
        SVG_DFD_0 + "\n\n```\n+-----------------------+              +-----------------------+"
    )

    md_content = md_content.replace(
        "```\n[CREATED] ---> [QUEUED] ---> [PREPROCESSING] ---> [PROCESSING] ---> [POSTPROCESSING] ---> [SUCCEEDED]",
        SVG_STATE_MACHINE + "\n\n```\n[CREATED] ---> [QUEUED] ---> [PREPROCESSING] ---> [PROCESSING] ---> [POSTPROCESSING] ---> [SUCCEEDED]"
    )

    # Insert page breaks before major chapters
    chapters_to_break = [
        "## CERTIFICATE",
        "## SELF DECLARATION",
        "## ACKNOWLEDGEMENT",
        "## ABSTRACT",
        "## TABLE OF CONTENTS",
        "## 1. INTRODUCTION",
        "## 2. OBJECTIVES OF THE PROJECT",
        "## 3. SCOPE OF THE PROJECT",
        "## 4. DEFINITION OF THE PROBLEM",
        "## 5. BENEFITS OF THE PROJECT",
        "## 6. MAIN MODULES OF THE PROJECT",
        "## 7. TECHNICAL OVERVIEW",
        "## 8. SYSTEM CONFIGURATION",
        "## 9. BLOCK DIAGRAM",
        "## 10. DATA FLOW DIAGRAM",
        "## 11. ENTITY-RELATIONSHIP",
        "## 12. PROJECT EXPLANATION",
        "## 13. CODING (SAMPLE WITH EXPLANATION)",
        "## 14. RESULT AND ANALYSIS",
        "## 15. SOFTWARE TESTING",
        "## 16. CONCLUSION",
        "## 17. BIBLIOGRAPHY OR REFERENCE",
        "## 18. PLAGIARISM REPORT",
        "## 19. PRESENTATION HANDOUTS"
    ]

    for chap in chapters_to_break:
        md_content = md_content.replace(chap, f'<div class="page-break"></div>\n\n{chap}')

    print("[3/5] Converting Markdown to formatted HTML...")
    html_body = markdown.markdown(
        md_content,
        extensions=["tables", "fenced_code", "toc"]
    )

    full_html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Modern Dress 2.0 - Project Report (Avnish Pandey)</title>
  <style>
    {CSS_STYLES}
  </style>
</head>
<body>
  {html_body}
</body>
</html>
"""

    with open(HTML_PATH, "w", encoding="utf-8") as f:
        f.write(full_html)
    print(f"Generated printable HTML: {HTML_PATH} ({len(full_html)} bytes)")

    print("[4/5] Executing Microsoft Edge headless print-to-PDF...")
    cmd = [
        EDGE_EXE,
        "--headless",
        "--disable-gpu",
        "--run-all-compositor-stages-before-draw",
        f"--print-to-pdf={PDF_OUT_ROOT}",
        "--no-pdf-header-footer",
        HTML_PATH
    ]

    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Error running Edge: {result.stderr}")
        return False

    if not os.path.exists(PDF_OUT_ROOT):
        print("Failed to locate output PDF file!")
        return False

    size_bytes = os.path.getsize(PDF_OUT_ROOT)
    print(f"[5/5] Success! PDF compiled: {PDF_OUT_ROOT} ({size_bytes:,} bytes)")

    # Copy to frontend/public for browser download
    shutil.copyfile(PDF_OUT_ROOT, PDF_OUT_PUBLIC)
    print(f"Copied public download artifact: {PDF_OUT_PUBLIC}")
    return True

if __name__ == "__main__":
    generate_pdf_report()
