"""
create_project_zip.py
Packages the complete Modern Dress 2.0 project into a clean, portable ZIP archive:
- Full Frontend & Backend Source Code
- Full Architecture Specifications & API documentation
- Database Models, Migrations, and Seed Data
- Testing Suites (13 Backend tests, 22 Frontend tests)
- Academic University Reports (PDF, Word DOCX, Markdown, HTML)
- Docker & Deployment Configurations
Candidate: Avnish Pandey (B2455R101A1025)
Institution: AKS University, Satna
"""

import os
import zipfile
import shutil
import time

PROJECT_ROOT = r"e:\Modern Dress"
ZIP_NAME = "Modern_Dress_2_0_Complete_Project_Avnish_Pandey.zip"
ZIP_DEST_ROOT = os.path.join(PROJECT_ROOT, ZIP_NAME)
ZIP_DEST_PUBLIC = os.path.join(PROJECT_ROOT, "frontend", "public", ZIP_NAME)

# Directories to exclude completely
EXCLUDE_DIRS = {
    "node_modules",
    ".venv",
    "venv",
    "__pycache__",
    ".pytest_cache",
    ".git",
    "dist",
    ".vite",
    ".idea",
    ".vscode",
}

# File extensions or specific files to exclude
EXCLUDE_EXTENSIONS = {
    ".pyc",
    ".pyo",
    ".pyd",
    ".log",
}

EXCLUDE_FILES = {
    ZIP_NAME,  # Don't zip the zip itself
    "package-lock.json", # optional, or keep it. Let's keep package-lock.json for reproducible npm install
}

def should_include(rel_path: str) -> bool:
    # Normalize separators
    parts = rel_path.replace("\\", "/").split("/")
    
    # Check directory exclusion
    for part in parts[:-1]:
        if part in EXCLUDE_DIRS:
            return False

    filename = parts[-1]
    if filename in EXCLUDE_DIRS or filename in EXCLUDE_FILES:
        return False

    _, ext = os.path.splitext(filename)
    if ext.lower() in EXCLUDE_EXTENSIONS:
        return False

    return True

def create_project_zip():
    print(f"Creating project ZIP archive: {ZIP_DEST_ROOT}")
    start_time = time.time()
    
    file_count = 0
    total_uncompressed_bytes = 0

    with zipfile.ZipFile(ZIP_DEST_ROOT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zipf:
        for root, dirs, files in os.walk(PROJECT_ROOT):
            # Prune excluded directories in-place so os.walk doesn't even traverse them
            dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]

            for file in files:
                abs_path = os.path.join(root, file)
                rel_path = os.path.relpath(abs_path, PROJECT_ROOT)

                if should_include(rel_path):
                    # Store inside a clean top-level root folder in zip
                    archive_path = os.path.join("Modern_Dress_2_0_Project", rel_path)
                    zipf.write(abs_path, archive_path)
                    file_count += 1
                    total_uncompressed_bytes += os.path.getsize(abs_path)

    zip_size = os.path.getsize(ZIP_DEST_ROOT)
    elapsed = time.time() - start_time

    print(f"Archived {file_count} files ({total_uncompressed_bytes / (1024*1024):.2f} MB uncompressed)")
    print(f"ZIP Archive Created: {ZIP_DEST_ROOT} ({zip_size / (1024*1024):.2f} MB, {zip_size:,} bytes) in {elapsed:.2f}s")

    # Copy to public folder for direct browser download
    os.makedirs(os.path.dirname(ZIP_DEST_PUBLIC), exist_ok=True)
    shutil.copyfile(ZIP_DEST_ROOT, ZIP_DEST_PUBLIC)
    print(f"Copied to web public directory: {ZIP_DEST_PUBLIC}")

if __name__ == "__main__":
    create_project_zip()
