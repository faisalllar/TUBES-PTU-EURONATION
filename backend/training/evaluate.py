"""
Model Evaluation Script
Generates comprehensive evaluation metrics and visualizations
"""

import os
import numpy as np
import json
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, classification_report
)
import tensorflow as tf

# Configuration
FEATURES_FILE = "features.npy"
LABELS_FILE = "labels.npy"
LABEL_MAP_FILE = "labels.json"
MODEL_FILE = "model.keras"
EVALUATION_OUTPUT = "evaluation_results.json"

def plot_confusion_matrix(cm, class_names, output_file="confusion_matrix.png"):
    """Plot and save confusion matrix"""
    plt.figure(figsize=(12, 10))
    sns.heatmap(
        cm, 
        annot=True, 
        fmt='d', 
        cmap='Blues',
        xticklabels=class_names,
        yticklabels=class_names,
        cbar_kws={'label': 'Count'}
    )
    plt.title('Confusion Matrix', fontsize=16, fontweight='bold', pad=20)
    plt.ylabel('True Label', fontsize=12)
    plt.xlabel('Predicted Label', fontsize=12)
    plt.xticks(rotation=45, ha='right')
    plt.yticks(rotation=0)
    plt.tight_layout()
    plt.savefig(output_file, dpi=300, bbox_inches='tight')
    print(f"  ✓ Confusion matrix saved to {output_file}")
    plt.close()

def plot_per_class_metrics(metrics_dict, output_file="per_class_metrics.png"):
    """Plot per-class precision, recall, and F1-score"""
    countries = list(metrics_dict.keys())
    precision = [metrics_dict[c]['precision'] for c in countries]
    recall = [metrics_dict[c]['recall'] for c in countries]
    f1 = [metrics_dict[c]['f1'] for c in countries]
    
    x = np.arange(len(countries))
    width = 0.25
    
    fig, ax = plt.subplots(figsize=(14, 6))
    
    ax.bar(x - width, precision, width, label='Precision', color='#3498db')
    ax.bar(x, recall, width, label='Recall', color='#2ecc71')
    ax.bar(x + width, f1, width, label='F1-Score', color='#e74c3c')
    
    ax.set_xlabel('Country', fontsize=12)
    ax.set_ylabel('Score', fontsize=12)
    ax.set_title('Per-Class Metrics', fontsize=14, fontweight='bold')
    ax.set_xticks(x)
    ax.set_xticklabels(countries, rotation=45, ha='right')
    ax.legend(fontsize=10)
    ax.grid(True, alpha=0.3, axis='y')
    ax.set_ylim([0, 1.05])
    
    plt.tight_layout()
    plt.savefig(output_file, dpi=300, bbox_inches='tight')
    print(f"  ✓ Per-class metrics saved to {output_file}")
    plt.close()

def evaluate_model():
    """Main evaluation function"""
    print("=" * 60)
    print("EuroNation Speech AI - Model Evaluation")
    print("=" * 60)
    
    # Check if required files exist
    required_files = [FEATURES_FILE, LABELS_FILE, LABEL_MAP_FILE, MODEL_FILE]
    for file in required_files:
        if not os.path.exists(file):
            print(f"\n❌ Error: {file} not found!")
            print("Please run train.py first.")
            return
    
    # Load data
    print("\n📂 Loading data and model...")
    X = np.load(FEATURES_FILE)
    y = np.load(LABELS_FILE)
    
    with open(LABEL_MAP_FILE, 'r') as f:
        label_names = json.load(f)
    
    # Add channel dimension
    X = np.expand_dims(X, axis=-1)
    
    # Load model
    model = tf.keras.models.load_model(MODEL_FILE)
    print(f"  ✓ Model loaded from {MODEL_FILE}")
    print(f"  ✓ Dataset: {X.shape[0]} samples")
    print(f"  ✓ Classes: {len(label_names)}")
    
    # Predictions
    print("\n🔮 Generating predictions...")
    y_pred_probs = model.predict(X, verbose=0)
    y_pred = np.argmax(y_pred_probs, axis=1)
    
    # Calculate metrics
    print("\n📊 Calculating metrics...")
    accuracy = accuracy_score(y, y_pred)
    precision = precision_score(y, y_pred, average='weighted')
    recall = recall_score(y, y_pred, average='weighted')
    f1 = f1_score(y, y_pred, average='weighted')
    
    print(f"\n🎯 Overall Metrics:")
    print(f"  Accuracy:  {accuracy:.4f} ({accuracy*100:.2f}%)")
    print(f"  Precision: {precision:.4f}")
    print(f"  Recall:    {recall:.4f}")
    print(f"  F1-Score:  {f1:.4f}")
    
    # Confusion matrix
    print("\n📉 Generating confusion matrix...")
    cm = confusion_matrix(y, y_pred)
    plot_confusion_matrix(cm, label_names)
    
    # Per-class metrics
    print("\n📊 Calculating per-class metrics...")
    report = classification_report(y, y_pred, target_names=label_names, output_dict=True)
    
    per_class_metrics = {}
    print("\n🏷️  Per-Class Performance:")
    print(f"{'Country':<12} {'Precision':<10} {'Recall':<10} {'F1-Score':<10} {'Support':<8}")
    print("-" * 52)
    
    for country in label_names:
        metrics = report[country]
        per_class_metrics[country] = {
            'precision': float(metrics['precision']),
            'recall': float(metrics['recall']),
            'f1': float(metrics['f1-score']),
            'support': int(metrics['support'])
        }
        print(f"{country:<12} {metrics['precision']:<10.4f} {metrics['recall']:<10.4f} "
              f"{metrics['f1-score']:<10.4f} {metrics['support']:<8}")
    
    plot_per_class_metrics(per_class_metrics)
    
    # Save evaluation results
    print("\n💾 Saving evaluation results...")
    
    evaluation_results = {
        'overall_metrics': {
            'accuracy': float(accuracy),
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1)
        },
        'confusion_matrix': cm.tolist(),
        'per_class_metrics': per_class_metrics,
        'classification_report': report,
        'total_samples': int(X.shape[0]),
        'num_classes': len(label_names),
        'class_names': label_names
    }
    
    with open(EVALUATION_OUTPUT, 'w') as f:
        json.dump(evaluation_results, f, indent=2)
    
    print(f"  ✓ Evaluation results saved to {EVALUATION_OUTPUT}")
    
    # Print summary
    print("\n" + "=" * 60)
    print("EVALUATION SUMMARY")
    print("=" * 60)
    print(f"\n✅ Evaluation completed successfully!")
    print(f"\n📁 Output Files:")
    print(f"  ✓ {EVALUATION_OUTPUT} - Evaluation metrics (JSON)")
    print(f"  ✓ confusion_matrix.png - Confusion matrix visualization")
    print(f"  ✓ per_class_metrics.png - Per-class metrics bar chart")
    print(f"\n🎯 Model is ready for deployment!")
    print("   Start the backend server to use the model for predictions.")
    print("=" * 60)

if __name__ == "__main__":
    evaluate_model()
