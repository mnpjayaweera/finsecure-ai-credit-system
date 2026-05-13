"""
FINSECURE - Fresh Demo Data Setup
==================================
SAFE script that:
  - Removes all existing users + their data (transactions, loans, scores, profiles)
  - Creates 3 fresh demo users with realistic Sri Lankan data
  - KEEPS all banks, branches, code, and Django superusers untouched
  - Asks for YES confirmation before deleting anything

Run with:  python fresh_demo.py
"""

import os
import sys
import django
from pathlib import Path
from datetime import datetime, timedelta
from decimal import Decimal

# ─── Auto-find Django settings ──────────────────────────────────────
BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))

settings_module = None
for item in BASE.iterdir():
    if item.is_dir() and (item / 'settings.py').exists():
        settings_module = f'{item.name}.settings'
        break

if not settings_module:
    print("ERROR: Could not find Django settings.py")
    sys.exit(1)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', settings_module)
django.setup()

from django.contrib.auth.models import User
from django.db import transaction as db_transaction
from api.models import (
    BusinessProfile, CreditScore, Transaction,
    LoanApplication, FinancialCompany, BankBranch
)

# Import the existing score generator (handles decimal clamping correctly)
print("\n  Loading ML engine (this takes ~10 seconds)...")
try:
    from api.views import auto_generate_score
    print("  ML engine loaded successfully")
except Exception as e:
    print(f"  WARNING: Could not import auto_generate_score: {e}")
    auto_generate_score = None


print("\n" + "=" * 60)
print("  FINSECURE - FRESH DEMO DATA SETUP")
print("=" * 60)

# ─── STEP 1: SHOW CURRENT STATE ─────────────────────────────────────
print("\n[STEP 1] Current Database State:")
print("-" * 60)

normal_users_count = User.objects.filter(is_superuser=False).count()
super_users_count = User.objects.filter(is_superuser=True).count()
profiles_count = BusinessProfile.objects.count()
tx_count = Transaction.objects.count()
loans_count = LoanApplication.objects.count()
scores_count = CreditScore.objects.count()
banks_count = FinancialCompany.objects.count()
branches_count = BankBranch.objects.count()

print(f"  Normal users:        {normal_users_count:>4}    <-- WILL DELETE")
print(f"  Django superusers:   {super_users_count:>4}    <-- WILL KEEP")
print(f"  Business profiles:   {profiles_count:>4}    <-- WILL DELETE")
print(f"  Transactions:        {tx_count:>4}    <-- WILL DELETE")
print(f"  Loan applications:   {loans_count:>4}    <-- WILL DELETE")
print(f"  Credit scores:       {scores_count:>4}    <-- WILL DELETE")
print(f"  Banks:               {banks_count:>4}    <-- WILL KEEP (safe)")
print(f"  Bank branches:       {branches_count:>4}    <-- WILL KEEP (safe)")

# ─── STEP 2: SHOW NEW USERS ─────────────────────────────────────────
print("\n[STEP 2] Will create 3 new demo users:")
print("-" * 60)
print("  Email                | Name           | Business        | Type     | District | Years")
print("  --------------------- | -------------- | --------------- | -------- | -------- | -----")
print("  kamal@gmail.com      | Kamal Perera   | Perera Grocery  | grocery  | colombo  | 10")
print("  nimal@gmail.com      | Nimal Fernando | Fernando Hware  | hardware | kandy    | 5")
print("  ayesha@gmail.com     | Ayesha Silva   | Silva Textile   | textile  | galle    | 1")
print("\n  Passwords: kamal12345, nimal12345, ayesha12345")

# ─── STEP 3: CONFIRMATION ───────────────────────────────────────────
print("\n" + "=" * 60)
print("  WARNING: This will DELETE all users (except superusers)!")
print("=" * 60)
confirm = input("  Type YES (uppercase) to continue, or anything else to cancel: ").strip()
if confirm != "YES":
    print("\n  Cancelled. NO changes made. Database is unchanged.")
    sys.exit(0)

# ─── STEP 4: DELETE OLD DATA ────────────────────────────────────────
print("\n[STEP 3] Deleting old data...")
try:
    with db_transaction.atomic():
        s_count = CreditScore.objects.all().delete()[0]
        print(f"  Deleted {s_count} credit scores")

        t_count = Transaction.objects.all().delete()[0]
        print(f"  Deleted {t_count} transactions")

        l_count = LoanApplication.objects.all().delete()[0]
        print(f"  Deleted {l_count} loan applications")

        p_count = BusinessProfile.objects.all().delete()[0]
        print(f"  Deleted {p_count} business profiles")

        u_count = User.objects.filter(is_superuser=False).delete()[0]
        print(f"  Deleted {u_count} normal users (superusers preserved)")
except Exception as e:
    print(f"\n  ERROR during deletion: {e}")
    print("  Database rolled back. No changes made.")
    sys.exit(1)

# ─── STEP 5: DEMO USER DATA DEFINITIONS ─────────────────────────────
demo_users = [
    {
        'username': 'kamal',
        'email': 'kamal@gmail.com',
        'password': 'kamal12345',
        'first_name': 'Kamal',
        'last_name': 'Perera',
        'business_name': "Perera Grocery Store",
        'business_type': 'grocery',
        'district': 'colombo',
        'phone_number': '0771234567',
        'monthly_income': 350000,
        'monthly_expenses': 200000,
        'years_in_business': 10,
        'business_address': 'No. 45, Galle Road, Colombo 03',
        'latitude': Decimal('6.9271000'),
        'longitude': Decimal('79.8612000'),
        'profile': 'high',
    },
    {
        'username': 'nimal',
        'email': 'nimal@gmail.com',
        'password': 'nimal12345',
        'first_name': 'Nimal',
        'last_name': 'Fernando',
        'business_name': 'Fernando Hardware Store',
        'business_type': 'hardware',
        'district': 'kandy',
        'phone_number': '0772345678',
        'monthly_income': 180000,
        'monthly_expenses': 130000,
        'years_in_business': 5,
        'business_address': 'No. 12, Peradeniya Road, Kandy',
        'latitude': Decimal('7.2906000'),
        'longitude': Decimal('80.6337000'),
        'profile': 'medium',
    },
    {
        'username': 'ayesha',
        'email': 'ayesha@gmail.com',
        'password': 'ayesha12345',
        'first_name': 'Ayesha',
        'last_name': 'Silva',
        'business_name': 'Silva Textile Shop',
        'business_type': 'textile',
        'district': 'galle',
        'phone_number': '0773456789',
        'monthly_income': 80000,
        'monthly_expenses': 65000,
        'years_in_business': 1,
        'business_address': 'No. 8, Main Street, Galle',
        'latitude': Decimal('6.0535000'),
        'longitude': Decimal('80.2210000'),
        'profile': 'low',
    },
]

# Transaction templates per profile (description, amount)
TX_TEMPLATES = {
    'high': {
        'income': [
            ('Daily sales - groceries', 12000),
            ('Weekly sales total', 80000),
            ('Monthly bulk customer order', 95000),
            ('Daily sales - groceries', 11500),
            ('Weekly sales total', 78000),
            ('Catering supply order', 25000),
            ('Daily sales - groceries', 13000),
            ('Weekly sales total', 82000),
        ],
        'expense': [
            ('Stock - rice 100kg bags', 35000),
            ('Vegetables and fruits', 18000),
            ('Shop rent monthly', 45000),
            ('Electricity bill', 8500),
            ('Staff salary - 2 staff', 60000),
            ('Water bill', 2500),
            ('Cleaning supplies', 3500),
            ('Packaging materials', 5000),
        ],
    },
    'medium': {
        'income': [
            ('Hardware sales daily', 7500),
            ('Weekly hardware total', 45000),
            ('Tools bulk order', 25000),
            ('Daily sales', 6800),
            ('Weekly sales total', 42000),
            ('Daily sales', 7200),
            ('Customer order - paint', 8500),
        ],
        'expense': [
            ('Hardware stock supplier', 28000),
            ('Tools restock', 15000),
            ('Shop rent monthly', 25000),
            ('Electricity bill', 5500),
            ('Staff salary - 1 staff', 25000),
            ('Transportation', 4500),
            ('Phone and internet', 2500),
        ],
    },
    'low': {
        'income': [
            ('Tailoring service', 3500),
            ('Fabric sales', 5000),
            ('Custom dress order', 8000),
            ('Daily sales', 2800),
            ('Wedding dress order', 12000),
            ('Repairs and alterations', 1500),
        ],
        'expense': [
            ('Fabric supplier', 18000),
            ('Thread and accessories', 4500),
            ('Shop rent monthly', 18000),
            ('Electricity bill', 3500),
            ('Sewing machine repair', 5500),
            ('Bus / transport', 2500),
        ],
    },
}

# Loan templates per profile
LOAN_TEMPLATES = {
    'high': [
        {'amount': 1500000, 'purpose': 'expansion', 'period': 36,
         'desc': 'Expand grocery store with new cold storage and shelving',
         'status': 'approved',
         'notes': 'Approved - excellent credit history and strong cash flow'},
        {'amount': 800000, 'purpose': 'inventory', 'period': 24,
         'desc': 'Bulk stock purchase for festive season',
         'status': 'pending', 'notes': ''},
    ],
    'medium': [
        {'amount': 600000, 'purpose': 'inventory', 'period': 24,
         'desc': 'Hardware stock expansion - new tool brands',
         'status': 'pending', 'notes': ''},
        {'amount': 300000, 'purpose': 'working_capital', 'period': 12,
         'desc': 'Working capital for daily operations',
         'status': 'rejected',
         'notes': 'Insufficient cash flow margin for requested amount'},
    ],
    'low': [
        {'amount': 250000, 'purpose': 'equipment', 'period': 24,
         'desc': 'New industrial sewing machine',
         'status': 'pending', 'notes': ''},
        {'amount': 150000, 'purpose': 'inventory', 'period': 12,
         'desc': 'Fabric and material stock',
         'status': 'rejected',
         'notes': 'High risk profile - business too new'},
    ],
}

# ─── STEP 6: CREATE NEW USERS ───────────────────────────────────────
print("\n[STEP 4] Creating new demo users...")
today = datetime.now().date()
banks_list = list(FinancialCompany.objects.filter(is_active=True))
print(f"  Found {len(banks_list)} banks to assign loans to")

success_count = 0
for ud in demo_users:
    print(f"\n  >> {ud['email']} ({ud['business_name']})")

    try:
        with db_transaction.atomic():
            # Create user
            user = User.objects.create_user(
                username=ud['username'],
                email=ud['email'],
                password=ud['password'],
                first_name=ud['first_name'],
                last_name=ud['last_name'],
            )

            # Create business profile
            business = BusinessProfile.objects.create(
                user=user,
                business_name=ud['business_name'],
                owner_name=f"{ud['first_name']} {ud['last_name']}",
                business_type=ud['business_type'],
                district=ud['district'],
                years_in_business=ud['years_in_business'],
                monthly_income=Decimal(str(ud['monthly_income'])),
                monthly_expenses=Decimal(str(ud['monthly_expenses'])),
                phone_number=ud['phone_number'],
                business_address=ud['business_address'],
                business_latitude=ud['latitude'],
                business_longitude=ud['longitude'],
            )

            # Create transactions
            templates = TX_TEMPLATES[ud['profile']]
            tx_made = 0
            for i, (desc, amount) in enumerate(templates['income']):
                Transaction.objects.create(
                    business=business,
                    transaction_type='income',
                    amount=Decimal(str(amount)),
                    description=desc,
                    date=today - timedelta(days=(i + 1) * 11),
                )
                tx_made += 1
            for i, (desc, amount) in enumerate(templates['expense']):
                Transaction.objects.create(
                    business=business,
                    transaction_type='expense',
                    amount=Decimal(str(amount)),
                    description=desc,
                    date=today - timedelta(days=(i + 1) * 12),
                )
                tx_made += 1

            # Create loans
            loans = LOAN_TEMPLATES[ud['profile']]
            loans_made = 0
            for i, ld in enumerate(loans):
                bank = banks_list[i % len(banks_list)] if banks_list else None
                LoanApplication.objects.create(
                    business=business,
                    amount_requested=Decimal(str(ld['amount'])),
                    purpose=ld['purpose'],
                    repayment_period=ld['period'],
                    description=ld['desc'],
                    status=ld['status'],
                    bank_notes=ld['notes'],
                    bank=bank,
                )
                loans_made += 1

        # Generate credit score (outside atomic - uses ML model)
        if auto_generate_score:
            score_obj = auto_generate_score(business)
            score_msg = f"Score: {score_obj.score} ({score_obj.risk_level})" if score_obj else "Score generation failed"
        else:
            score_msg = "Score skipped (no auto_generate_score)"

        print(f"     User created                | {ud['username']} / {ud['password']}")
        print(f"     Business profile created    | {ud['business_name']}")
        print(f"     Transactions created        | {tx_made}")
        print(f"     Loan applications created   | {loans_made}")
        print(f"     Credit score generated      | {score_msg}")
        success_count += 1

    except Exception as e:
        print(f"     ERROR creating {ud['email']}: {e}")
        import traceback
        traceback.print_exc()
        continue

# ─── FINAL SUMMARY ─────────────────────────────────────────────────
print("\n" + "=" * 60)
print("  FINAL DATABASE STATE")
print("=" * 60)
print(f"  Users:         {User.objects.count()}  ({User.objects.filter(is_superuser=True).count()} superuser, {User.objects.filter(is_superuser=False).count()} normal)")
print(f"  Profiles:      {BusinessProfile.objects.count()}")
print(f"  Transactions:  {Transaction.objects.count()}")
print(f"  Loans:         {LoanApplication.objects.count()}")
print(f"  Scores:        {CreditScore.objects.count()}")
print(f"  Banks:         {FinancialCompany.objects.count()}  (preserved!)")
print(f"  Branches:      {BankBranch.objects.count()}  (preserved!)")

print("\n  >> LOGIN CREDENTIALS FOR DEMO <<")
print("  ─────────────────────────────────────────────────────────")
print("  HIGH score:    kamal@gmail.com   / kamal12345    (Grocery, 10yr)")
print("  MEDIUM score:  nimal@gmail.com   / nimal12345    (Hardware, 5yr)")
print("  LOW score:     ayesha@gmail.com  / ayesha12345   (Textile, 1yr)")

print("\n" + "=" * 60)
print(f"  DONE! Successfully created {success_count}/3 demo users")
print("=" * 60)
print("  NEXT STEPS:")
print("  1. Restart Django server (Ctrl+C, then 'python manage.py runserver')")
print("  2. Open Chrome -> http://localhost:5173")
print("  3. Login with one of the 3 demo accounts above")
print("  4. Hard refresh: Ctrl + Shift + R")
print("  5. Check: Dashboard, Transactions, Loans, Compare Banks pages")
print("=" * 60)
