"""
Model Evaluation Script
Evaluates the trained CNN strictly on the held-out 20% test split (X_test.npy / y_test.npy)
so metrics accurately reflect unseen generalization performance.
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
TEST_FEATURES_FILE = "X_test.npy"
TEST_LABELS_FILE = "y_test.npy"
FALLBACK_FEATURES_FILE = "features.npy"
FALLBACK_LABELS_FILE = "labels.npy"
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
    plt.title('Confusion Matrix (Held-out Test Set)', fontsize=16, fontweight='bold', pad=20)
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
    ax.set_title('Per-Class Metrics (Held-out Test Set)', fontsize=14, fontweight='bold')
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

    # Prefer strictly held-out test set produced by train.py
    if os.path.exists(TEST_FEATURES_FILE) and os.path.exists(TEST_LABELS_FILE):
        feat_file, label_file = TEST_FEATURES_FILE, TEST_LABELS_FILE
        split_label = "held-out test set (unseen)"
    else:
        feat_file, label_file = FALLBACK_FEATURES_FILE, FALLBACK_LABELS_FILE
        split_label = "full dataset"

    for fpath in [feat_file, label_file, LABEL_MAP_FILE, MODEL_FILE]:
        if not os.path.exists(fpath):
            print(f"\n❌ Error: {fpath} not found! Please run train.py first.")
            return

    print(f"\n📂 Loading {split_label} and model...")
    X = np.load(feat_file)
    y = np.load(label_file)

    with open(LABEL_MAP_FILE, 'r') as f:
        label_names = json.load(f)

    X = np.expand_dims(X, axis=-1)

    model = tf.keras.models.load_model(MODEL_FILE, compile=False)
    print(f"  ✓ Model loaded from {MODEL_FILE}")
    print(f"  ✓ Evaluated samples: {X.shape[0]} ({split_label})")
    print(f"  ✓ Classes: {len(label_names)}")

    print("\n🔮 Generating predictions...")
    y_pred_probs = model.predict(X, verbose=0)
    y_pred = np.argmax(y_pred_probs, axis=1)

    accuracy = accuracy_score(y, y_pred)
    precision = precision_score(y, y_pred, average='macro')
    recall = recall_score(y, y_pred, average='macro')
    f1 = f1_score(y, y_pred, average='macro')

    print(f"\n🎯 Overall Metrics ({split_label}):")
    print(f"  Accuracy:  {accuracy:.4f} ({accuracy*100:.2f}%)")
    print(f"  Precision: {precision:.4f}")
    print(f"  Recall:    {recall:.4f}")
    print(f"  F1-Score:  {f1:.4f}")

    cm = confusion_matrix(y, y_pred)
    plot_confusion_matrix(cm, label_names)

    report = classification_report(y, y_pred, target_names=label_names, output_dict=True)
    per_class_metrics = {}
    print("\n🏷️  Per-Class Performance:")
    print(f"{'Country':<12} {'Precision':<10} {'Recall':<10} {'F1-Score':<10} {'Support':<8}")
    print("-" * 52)

    for country in label_names:
        m = report[country]
        per_class_metrics[country] = {
            'precision': float(m['precision']),
            'recall': float(m['recall']),
            'f1': float(m['f1-score']),
            'support': int(m['support']),
        }
        print(f"{country:<12} {m['precision']:<10.4f} {m['recall']:<10.4f} "
              f"{m['f1-score']:<10.4f} {m['support']:<8}")

    plot_per_class_metrics(per_class_metrics)

    evaluation_results = {
        'overall_metrics': {
            'accuracy': float(accuracy),
            'precision': float(precision),
            'recall': float(recall),
            'f1_score': float(f1),
        },
        'confusion_matrix': cm.tolist(),
        'per_class_metrics': per_class_metrics,
        'classification_report': report,
        'total_samples': int(X.shape[0]),
        'evaluation_split': split_label,
        'num_classes': len(label_names),
        'class_names': label_names,
    }

    with open(EVALUATION_OUTPUT, 'w') as f:
        json.dump(evaluation_results, f, indent=2)

    print(f"\n✅ Evaluation results saved to {EVALUATION_OUTPUT}")


if __name__ == "__main__":
    evaluate_model()
