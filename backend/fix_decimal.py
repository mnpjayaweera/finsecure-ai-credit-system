"""
FinSecure - Fix probability_default Decimal corruption
=======================================================
Run: python fix_probability.py

Resets ALL probability_default values to a safe value (0.5)
so dashboard can read scores without crashing.
"""

import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.db import connection

print("=" * 60)
print("🔧 Fixing probability_default values...")
print("=" * 60)

with connection.cursor() as cursor:
    # Count existing scores
    cursor.execute("SELECT COUNT(*) FROM api_creditscore")
    count = cursor.fetchone()[0]
    print(f"\n📊 Found {count} credit score(s)")

    if count > 0:
        # Reset ALL probability_default to safe value 0.5
        cursor.execute("UPDATE api_creditscore SET probability_default = '0.5'")
        print(f"✅ Reset probability_default for {cursor.rowcount} score(s)")
    else:
        print("⚠️  No scores to fix")

print("\n" + "=" * 60)
print("🎉 DONE! Now refresh dashboard - score should show!")
print("=" * 60)
