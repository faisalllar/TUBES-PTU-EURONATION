#!/usr/bin/env python3
"""
EuroNation Speech AI - Setup Verification Script
Checks if all requirements are met for running the application
"""

import sys
import os
import subprocess
from pathlib import Path

def print_header(text):
    print("\n" + "=" * 60)
    print(f"  {text}")
    print("=" * 60)

def print_check(status, message):
    symbol = "✓" if status else "✗"
    print(f"  {symbol} {message}")
    return status

def check_python_version():
    """Check if Python version is 3.8+"""
    version = sys.version_info
    return version.major == 3 and version.minor >= 8

def check_command(command):
    """Check if a command exists"""
    try:
        subprocess.run([command, "--version"], 
                      stdout=subprocess.PIPE, 
                      stderr=subprocess.PIPE,
                      check=True)
        return True
    except (subprocess.CalledProcessError, FileNotFoundError):
        return False

def check_python_package(package):
    """Check if a Python package is installed"""
    try:
        __import__(package)
        return True
    except ImportError:
        return False

def check_directory(path):
    """Check if directory exists"""
    return os.path.isdir(path)

def check_file(path):
    """Check if file exists"""
    return os.path.isfile(path)

def main():
    print_header("EuroNation Speech AI - Setup Verification")
    print("\nThis script checks if your environment is ready.\n")
    
    all_good = True
    
    # System Requirements
    print_header("System Requirements")
    all_good &= print_check(
        check_python_version(),
        f"Python 3.8+ (Current: {sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro})"
    )
    all_good &= print_check(
        check_command("node"),
        "Node.js installed"
    )
    all_good &= print_check(
        check_command("npm"),
        "npm installed"
    )
    
    # Backend Structure
    print_header("Backend Structure")
    all_good &= print_check(
        check_directory("backend"),
        "backend/ directory exists"
    )
    all_good &= print_check(
        check_file("backend/main.py"),
        "backend/main.py exists"
    )
    all_good &= print_check(
        check_file("backend/requirements.txt"),
        "backend/requirements.txt exists"
    )
    all_good &= print_check(
        check_directory("backend/services"),
        "backend/services/ directory exists"
    )
    all_good &= print_check(
        check_directory("backend/training"),
        "backend/training/ directory exists"
    )
    
    # Frontend Structure
    print_header("Frontend Structure")
    all_good &= print_check(
        check_directory("frontend"),
        "frontend/ directory exists"
    )
    all_good &= print_check(
        check_file("frontend/package.json"),
        "frontend/package.json exists"
    )
    all_good &= print_check(
        check_file("frontend/vite.config.js"),
        "frontend/vite.config.js exists"
    )
    all_good &= print_check(
        check_directory("frontend/src"),
        "frontend/src/ directory exists"
    )
    
    # Python Virtual Environment
    print_header("Backend Virtual Environment")
    venv_exists = check_directory("backend/venv")
    print_check(venv_exists, "backend/venv/ directory exists")
    
    if not venv_exists:
        print("\n  ⚠️  Virtual environment not found!")
        print("     Run: cd backend && python -m venv venv")
        all_good = False
    else:
        # Check if common packages are installed
        if sys.prefix.startswith(str(Path("backend/venv").resolve())):
            print("\n  Checking installed packages (in venv)...")
            packages = ["fastapi", "uvicorn", "librosa", "numpy"]
            for package in packages:
                print_check(check_python_package(package), f"  {package} installed")
        else:
            print("\n  ⚠️  Not running in virtual environment")
            print("     Activate: backend\\venv\\Scripts\\activate (Windows)")
            print("            or: source backend/venv/bin/activate (macOS/Linux)")
    
    # Node Modules
    print_header("Frontend Dependencies")
    node_modules_exists = check_directory("frontend/node_modules")
    print_check(node_modules_exists, "frontend/node_modules/ exists")
    
    if not node_modules_exists:
        print("\n  ⚠️  Node modules not installed!")
        print("     Run: cd frontend && npm install")
        all_good = False
    
    # Training Dataset (Optional)
    print_header("Training Dataset (Optional)")
    dataset_exists = check_directory("backend/training/dataset")
    print_check(dataset_exists, "backend/training/dataset/ exists")
    
    if dataset_exists:
        countries = [
            "Jerman", "Perancis", "Belanda", "Yunani", "Italia",
            "Spanyol", "Swedia", "Turki", "Rusia", "Inggris"
        ]
        for country in countries:
            path = f"backend/training/dataset/{country}"
            exists = check_directory(path)
            if exists:
                # Count WAV files
                wav_count = len(list(Path(path).glob("*.wav")))
                print_check(
                    wav_count == 100,
                    f"{country}/ ({wav_count} WAV files)"
                )
            else:
                print_check(False, f"{country}/ directory")
    else:
        print("\n  ℹ️  Dataset not created yet (optional for demo mode)")
    
    # Trained Model (Optional)
    print_header("Trained Model (Optional)")
    model_exists = check_file("backend/training/model.keras")
    labels_exists = check_file("backend/training/labels.json")
    
    print_check(model_exists, "model.keras exists")
    print_check(labels_exists, "labels.json exists")
    
    if not model_exists or not labels_exists:
        print("\n  ℹ️  Model not trained yet (optional for demo mode)")
        print("     The app will work with demo predictions")
    
    # Documentation
    print_header("Documentation")
    docs = [
        "README.md",
        "SETUP.md",
        "QUICKSTART.md",
        "PROJECT_STRUCTURE.md",
        "CHECKLIST.md"
    ]
    for doc in docs:
        print_check(check_file(doc), doc)
    
    # Final Summary
    print_header("Summary")
    if all_good:
        print("\n  ✓ All essential requirements are met!")
        print("\n  You can start the application:")
        print("    1. Backend:  cd backend && python main.py")
        print("    2. Frontend: cd frontend && npm run dev")
        print("    3. Open:     http://localhost:5173")
    else:
        print("\n  ✗ Some requirements are not met.")
        print("\n  Please follow the instructions above to fix issues.")
        print("  Then run this script again to verify.")
    
    print("\n" + "=" * 60)
    print()
    
    return 0 if all_good else 1

if __name__ == "__main__":
    sys.exit(main())
