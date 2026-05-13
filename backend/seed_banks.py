"""
FinSecure Seed Script - Adds 8 Sri Lankan Banks + 40 Branches
Run: python seed_banks.py
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from api.models import FinancialCompany, BankBranch

print("=" * 60)
print("FinSecure - Loading Sri Lankan Banks Data")
print("=" * 60)

# Clear old data first
print("\nClearing old banks and branches...")
BankBranch.objects.all().delete()
FinancialCompany.objects.all().delete()

# ── 8 SRI LANKAN BANKS ────────────────────────────────────────────────────────
banks_data = [
    {
        'name': 'Bank of Ceylon',
        'short_name': 'BOC',
        'description': 'Sri Lanka\'s largest government-owned commercial bank. Best for small businesses with lowest interest rates and easy approval.',
        'min_credit_score': 550,
        'min_loan_amount': 50000,
        'max_loan_amount': 10000000,
        'interest_rate': 11.50,
        'max_repayment_months': 60,
        'min_business_years': 1,
        'min_monthly_income': 50000,
        'processing_fee_percent': 1.0,
        'special_features': 'Government Bank | Lowest Interest | Easy Approval | No Collateral Below LKR 500,000',
        'email': 'loans@boc.lk',
        'phone': '+94 11 2204444',
        'whatsapp': '+94 77 1112204',
        'website': 'https://www.boc.lk',
        'facebook': 'https://www.facebook.com/BankofCeylon',
        'head_office_address': 'BOC Square, 1 Bank of Ceylon Mawatha, Colombo 01',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:00 PM, Sat: 9:00 AM - 1:00 PM',
    },
    {
        'name': 'People\'s Bank',
        'short_name': 'PB',
        'description': 'Government-owned bank serving the people of Sri Lanka. Friendly to first-time business owners and farmers.',
        'min_credit_score': 540,
        'min_loan_amount': 25000,
        'max_loan_amount': 8000000,
        'interest_rate': 11.75,
        'max_repayment_months': 60,
        'min_business_years': 1,
        'min_monthly_income': 40000,
        'processing_fee_percent': 1.0,
        'special_features': 'Government Bank | Farmer Friendly | Low Interest | Quick Processing for Rural Businesses',
        'email': 'info@peoplesbank.lk',
        'phone': '+94 11 2481481',
        'whatsapp': '+94 77 2481481',
        'website': 'https://www.peoplesbank.lk',
        'facebook': 'https://www.facebook.com/peoplesbanksl',
        'head_office_address': 'No. 75, Sir Chittampalam A Gardiner Mawatha, Colombo 02',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:00 PM, Sat: 9:00 AM - 1:00 PM',
    },
    {
        'name': 'Commercial Bank of Ceylon',
        'short_name': 'COMBANK',
        'description': 'Sri Lanka\'s leading private commercial bank with strong digital banking and SME services.',
        'min_credit_score': 650,
        'min_loan_amount': 100000,
        'max_loan_amount': 15000000,
        'interest_rate': 13.00,
        'max_repayment_months': 72,
        'min_business_years': 2,
        'min_monthly_income': 80000,
        'processing_fee_percent': 1.5,
        'special_features': 'Best Digital Banking | Mobile Loans | Fast Approval | Premium Service',
        'email': 'business@combank.lk',
        'phone': '+94 11 2486000',
        'whatsapp': '+94 76 1486000',
        'website': 'https://www.combank.lk',
        'facebook': 'https://www.facebook.com/ComBankSL',
        'head_office_address': 'Commercial House, No. 21, Bristol Street, Colombo 01',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:30 PM',
    },
    {
        'name': 'Sampath Bank',
        'short_name': 'SAMPATH',
        'description': 'Modern private bank known for technology, fast approvals, and customer-friendly business loans.',
        'min_credit_score': 600,
        'min_loan_amount': 75000,
        'max_loan_amount': 10000000,
        'interest_rate': 12.50,
        'max_repayment_months': 60,
        'min_business_years': 2,
        'min_monthly_income': 60000,
        'processing_fee_percent': 1.25,
        'special_features': 'Fastest Approval | 24/7 Online | Doorstep Service | SME Specialist',
        'email': 'loans@sampath.lk',
        'phone': '+94 11 2300260',
        'whatsapp': '+94 77 2300260',
        'website': 'https://www.sampath.lk',
        'facebook': 'https://www.facebook.com/SampathBankPLC',
        'head_office_address': 'No. 110, Sir James Peiris Mawatha, Colombo 02',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:30 PM, Sat: 9:00 AM - 1:00 PM',
    },
    {
        'name': 'Hatton National Bank',
        'short_name': 'HNB',
        'description': 'One of the oldest private banks in Sri Lanka, specializing in small and medium business loans.',
        'min_credit_score': 650,
        'min_loan_amount': 100000,
        'max_loan_amount': 12000000,
        'interest_rate': 12.75,
        'max_repayment_months': 72,
        'min_business_years': 2,
        'min_monthly_income': 75000,
        'processing_fee_percent': 1.5,
        'special_features': 'SME Specialist | Trusted Brand | Wide Branch Network | Business Mentoring',
        'email': 'sme@hnb.net',
        'phone': '+94 11 2462462',
        'whatsapp': '+94 71 2462462',
        'website': 'https://www.hnb.net',
        'facebook': 'https://www.facebook.com/HNBPLC',
        'head_office_address': 'HNB Towers, No. 479, T. B. Jayah Mawatha, Colombo 10',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:30 PM',
    },
    {
        'name': 'Seylan Bank',
        'short_name': 'SEYLAN',
        'description': 'Friendly private bank known for small business loans and easy eligibility criteria.',
        'min_credit_score': 580,
        'min_loan_amount': 50000,
        'max_loan_amount': 7000000,
        'interest_rate': 13.50,
        'max_repayment_months': 60,
        'min_business_years': 1,
        'min_monthly_income': 50000,
        'processing_fee_percent': 1.25,
        'special_features': 'Easy Eligibility | Small Business Friendly | Quick Decisions | No Hidden Fees',
        'email': 'business@seylan.lk',
        'phone': '+94 11 2456456',
        'whatsapp': '+94 77 2456456',
        'website': 'https://www.seylan.lk',
        'facebook': 'https://www.facebook.com/seylanbank',
        'head_office_address': 'Seylan Towers, No. 90, Galle Road, Colombo 03',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:00 PM',
    },
    {
        'name': 'DFCC Bank',
        'short_name': 'DFCC',
        'description': 'Premium development finance bank offering the largest loan amounts at the lowest interest rates for established businesses.',
        'min_credit_score': 700,
        'min_loan_amount': 250000,
        'max_loan_amount': 20000000,
        'interest_rate': 11.00,
        'max_repayment_months': 84,
        'min_business_years': 3,
        'min_monthly_income': 100000,
        'processing_fee_percent': 1.5,
        'special_features': 'Lowest Interest | Largest Loans | Long Tenure | Premium Customers Only',
        'email': 'business@dfcc.lk',
        'phone': '+94 11 2371371',
        'whatsapp': '+94 77 2371371',
        'website': 'https://www.dfcc.lk',
        'facebook': 'https://www.facebook.com/DFCCBankPLC',
        'head_office_address': 'DFCC Building, No. 73/5, Galle Road, Colombo 03',
        'operating_hours': 'Mon-Fri: 9:00 AM - 4:00 PM',
    },
    {
        'name': 'NDB Bank',
        'short_name': 'NDB',
        'description': 'National Development Bank — focused on helping growing businesses with development-friendly loans.',
        'min_credit_score': 620,
        'min_loan_amount': 100000,
        'max_loan_amount': 12000000,
        'interest_rate': 12.00,
        'max_repayment_months': 72,
        'min_business_years': 2,
        'min_monthly_income': 70000,
        'processing_fee_percent': 1.25,
        'special_features': 'Development Bank | Business Growth Support | Flexible Terms | Modern Digital Tools',
        'email': 'business@ndbbank.com',
        'phone': '+94 11 2448888',
        'whatsapp': '+94 77 2448888',
        'website': 'https://www.ndbbank.com',
        'facebook': 'https://www.facebook.com/NDBBankPLC',
        'head_office_address': 'NDB EDB Tower, No. 40, Nawam Mawatha, Colombo 02',
        'operating_hours': 'Mon-Fri: 9:00 AM - 3:30 PM',
    },
]

# ── BRANCH LOCATIONS (Same 5 cities for all banks) ────────────────────────────
# Format: (branch_name, city, district, latitude, longitude, phone_prefix)
branch_locations = [
    ('Colombo Main Branch', 'Colombo', 'Colombo', 6.9271, 79.8612, '+94 11'),
    ('Kandy Branch', 'Kandy', 'Kandy', 7.2906, 80.6337, '+94 81'),
    ('Galle Branch', 'Galle', 'Galle', 6.0535, 80.2210, '+94 91'),
    ('Kurunegala Branch', 'Kurunegala', 'Kurunegala', 7.4863, 80.3623, '+94 37'),
    ('Jaffna Branch', 'Jaffna', 'Jaffna', 9.6615, 80.0255, '+94 21'),
]

# ── CREATE BANKS AND BRANCHES ────────────────────────────────────────────────
total_banks = 0
total_branches = 0

for bank_info in banks_data:
    bank = FinancialCompany.objects.create(**bank_info)
    total_banks += 1
    print(f"\n[OK] Bank #{total_banks}: {bank.name} ({bank.short_name})")
    print(f"     Interest: {bank.interest_rate}% | Min Score: {bank.min_credit_score} | Max Loan: LKR {bank.max_loan_amount:,.0f}")
    
    for branch_name, city, district, lat, lng, phone_prefix in branch_locations:
        branch = BankBranch.objects.create(
            bank=bank,
            branch_name=branch_name,
            address=f'{bank.short_name} {branch_name}, Main Street, {city}',
            city=city,
            district=district,
            latitude=lat,
            longitude=lng,
            phone=f'{phone_prefix} 222{total_banks}{total_branches % 1000:03d}',
            email=f'{city.lower()}@{bank.short_name.lower()}.lk',
            manager_name=f'{bank.short_name} {city} Manager',
        )
        total_branches += 1
        print(f"     -> {branch.branch_name} (lat: {lat}, lng: {lng})")

# ── DONE ──────────────────────────────────────────────────────────────────────
print("\n" + "=" * 60)
print(f"SUCCESS!")
print(f"Banks added: {total_banks}")
print(f"Branches added: {total_branches}")
print("=" * 60)
print("\nNow start your Django server and check the admin panel!")
print("Admin URL: http://localhost:8000/admin/\n")