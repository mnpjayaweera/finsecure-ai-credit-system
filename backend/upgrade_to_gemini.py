"""
=============================================================
  FinSecure - Gemini AI Chatbot Upgrade Script
=============================================================

WHAT THIS DOES:
- Adds your Gemini API key to config/settings.py
- Replaces your old chatbot in api/views.py with a smart AI chatbot
- Creates backups of both files (nothing is lost!)
- Tests your API key BEFORE making changes

HOW TO USE:
1. Save this file as: upgrade_to_gemini.py
2. Put it in your finsecure folder
3. Open PowerShell in finsecure folder
4. Run: python upgrade_to_gemini.py
5. Follow the prompts
=============================================================
"""

import os
import ast
import shutil
import sys
from datetime import datetime

# ============================================================
# CONFIGURATION
# ============================================================
VIEWS_FILE = os.path.join("api", "views.py")
SETTINGS_FILE = os.path.join("config", "settings.py")
BACKUP_SUFFIX = datetime.now().strftime("_backup_%Y%m%d_%H%M%S.py")


# ============================================================
# THE NEW AI CHATBOT CODE (will replace the old function)
# ============================================================
NEW_CHATBOT_CODE = '''@api_view(['POST'])
@permission_classes([IsAuthenticated])
def chatbot(request):
    """AI-powered chatbot using Google Gemini.
    Uses the logged-in user\\'s real business data for personal answers."""
    from google import genai
    from google.genai import types
    from django.conf import settings as dj_settings

    message = request.data.get('message', '').strip()
    if not message:
        return Response({'reply': "Please type a question!"})

    # Check API key is configured
    api_key = getattr(dj_settings, 'GEMINI_API_KEY', None)
    if not api_key:
        return Response({
            'reply': "Chatbot is not configured yet. Please contact admin."
        })

    # Get the user\\'s real business data for personalized answers
    user_context = "This user has not set up a business profile yet."
    try:
        business = BusinessProfile.objects.get(user=request.user)
        latest_score = CreditScore.objects.filter(business=business).order_by('-created_at').first()

        user_context = (
            "USER REAL DATA FROM DATABASE:\\n"
            "- Business Name: " + str(business.business_name or 'Not set') + "\\n"
            "- Owner Name: " + str(business.owner_name or 'Not set') + "\\n"
            "- Business Type: " + str(business.business_type or 'Not set') + "\\n"
            "- District: " + str(business.district or 'Not set') + "\\n"
            "- Years in Business: " + str(business.years_in_business or 0) + "\\n"
            "- Monthly Income: LKR " + format(float(business.monthly_income or 0), ',.0f') + "\\n"
            "- Monthly Expenses: LKR " + format(float(business.monthly_expenses or 0), ',.0f') + "\\n"
            "- Credit Score: " + (str(latest_score.score) if latest_score else 'Not yet generated') + "\\n"
            "- Risk Level: " + (str(latest_score.risk_level) if latest_score else 'Not yet generated') + "\\n"
        )
    except BusinessProfile.DoesNotExist:
        pass
    except Exception as e:
        print('Chatbot user data error:', e)

    # System prompt - locks AI to FinSecure topics only
    system_prompt = (
        "You are FinSecure AI Assistant.\\n"
        "FinSecure is a Sri Lankan credit scoring app that helps small "
        "business owners understand their credit score, finances, and loan options.\\n\\n"
        + user_context + "\\n\\n"
        "YOUR STRICT RULES:\\n"
        "1. ONLY answer questions about these topics:\\n"
        "   - Credit scores and credit risk\\n"
        "   - Business and personal loans\\n"
        "   - Business finance (income, expenses, savings)\\n"
        "   - Sri Lankan banks (Commercial Bank, BOC, HNB, Sampath, etc.)\\n"
        "   - Small business advice for Sri Lanka\\n"
        "   - FinSecure app features\\n\\n"
        "2. If asked about ANY other topic (cooking, sports, weather, jokes, "
        "politics, religion, etc.), politely refuse with:\\n"
        "   \\"Sorry, I can only help with FinSecure topics like credit scores "
        "and loans. How can I help you with that?\\"\\n\\n"
        "3. USE THE USER DATA above to make answers PERSONAL. Examples:\\n"
        "   - User asks \\"What is my score?\\" -> tell them their actual score number\\n"
        "   - User asks \\"How to improve my score?\\" -> give advice based on their numbers\\n"
        "   - User asks \\"Can I get a loan?\\" -> analyze their income, score, expenses\\n\\n"
        "4. Keep answers SHORT (2-4 sentences max), friendly, easy to understand.\\n"
        "5. Use simple English (users may not be native English speakers).\\n"
        "6. Use LKR (Sri Lankan Rupees) for all money amounts.\\n"
        "7. Be encouraging - many users are first-time loan applicants and "
        "may be nervous. Build their confidence.\\n"
    )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            config=types.GenerateContentConfig(
                system_instruction=system_prompt
            ),
            contents=message
        )
        return Response({'reply': response.text})
    except Exception as e:
        print('Chatbot Gemini error:', e)
        return Response({
            'reply': "Sorry, I had a small problem. Please try asking again!"
        })
'''


# ============================================================
# HELPER FUNCTIONS
# ============================================================
def print_step(num, title):
    print()
    print("=" * 60)
    print("  STEP " + str(num) + ": " + title)
    print("=" * 60)


def print_error(msg):
    print()
    print("[X] ERROR: " + msg)


def print_ok(msg):
    print("[OK] " + msg)


# ============================================================
# MAIN SCRIPT
# ============================================================
print()
print("=" * 60)
print("  FinSecure - Gemini AI Chatbot Upgrade")
print("=" * 60)
print()
print("This script will upgrade your chatbot to use Google Gemini AI.")
print("It will create backups of your files before making changes.")
print()

# Check we're in the right folder
if not os.path.exists(VIEWS_FILE) or not os.path.exists(SETTINGS_FILE):
    print_error("Can't find your project files!")
    print("Make sure you run this script from the finsecure folder.")
    print("Current folder: " + os.getcwd())
    print("Expected files: " + VIEWS_FILE + " and " + SETTINGS_FILE)
    input("\nPress Enter to exit...")
    sys.exit(1)

print_ok("Found your project files")


# ============================================================
# STEP 1: Get API key
# ============================================================
print_step(1, "Enter your Gemini API key")
print()
print("Open gemini_key.txt from your Desktop and copy the key.")
print("(The key starts with 'AIza...')")
print()

api_key = input("Paste your Gemini API key here: ").strip()
api_key = api_key.strip('"').strip("'")  # Remove quotes if any

if not api_key:
    print_error("No API key entered!")
    input("\nPress Enter to exit...")
    sys.exit(1)

if not api_key.startswith("AIza"):
    print()
    print("[!] Warning: Key doesn't start with 'AIza'")
    confirm = input("Continue anyway? (yes/no): ").strip().lower()
    if confirm not in ('yes', 'y'):
        sys.exit(0)


# ============================================================
# STEP 2: Test the API key
# ============================================================
print_step(2, "Testing your API key")
print()
print("Sending test message to Gemini AI...")

try:
    from google import genai
    client = genai.Client(api_key=api_key)
    test_response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Reply with just the word: OK"
    )
    print_ok("API key works! Gemini says: " + test_response.text.strip()[:50])
except Exception as e:
    print_error("API key test failed!")
    print("   Reason: " + str(e))
    print()
    print("Please check your key in gemini_key.txt and run this script again.")
    input("\nPress Enter to exit...")
    sys.exit(1)


# ============================================================
# STEP 3: Backup files
# ============================================================
print_step(3, "Creating backups of your files")

for f in [VIEWS_FILE, SETTINGS_FILE]:
    backup = f + BACKUP_SUFFIX
    shutil.copy2(f, backup)
    print_ok(f + " --> " + backup)


# ============================================================
# STEP 4: Add API key to settings.py
# ============================================================
print_step(4, "Adding API key to config/settings.py")

with open(SETTINGS_FILE, 'r', encoding='utf-8') as f:
    settings_content = f.read()

if 'GEMINI_API_KEY' in settings_content:
    import re
    settings_content = re.sub(
        r'GEMINI_API_KEY\s*=\s*[\'"][^\'"]*[\'"]',
        'GEMINI_API_KEY = "' + api_key + '"',
        settings_content
    )
    print_ok("Updated existing GEMINI_API_KEY")
else:
    settings_content = settings_content.rstrip() + (
        "\n\n"
        "# === GEMINI AI CHATBOT ===\n"
        "# Free API key from: https://aistudio.google.com/app/apikey\n"
        "# IMPORTANT: Never share this key or commit to public Git!\n"
        'GEMINI_API_KEY = "' + api_key + '"\n'
    )
    print_ok("Added GEMINI_API_KEY to settings.py")

with open(SETTINGS_FILE, 'w', encoding='utf-8') as f:
    f.write(settings_content)


# ============================================================
# STEP 5: Replace chatbot function in views.py
# ============================================================
print_step(5, "Replacing chatbot function in api/views.py")

with open(VIEWS_FILE, 'r', encoding='utf-8') as f:
    views_content = f.read()

try:
    tree = ast.parse(views_content)
except SyntaxError as e:
    print_error("views.py has a syntax error!")
    print("   " + str(e))
    print("   Restoring backup...")
    shutil.copy2(VIEWS_FILE + BACKUP_SUFFIX, VIEWS_FILE)
    input("\nPress Enter to exit...")
    sys.exit(1)

# Find the chatbot function using AST (Python's parser)
chatbot_start = None
chatbot_end = None

for node in ast.walk(tree):
    if isinstance(node, ast.FunctionDef) and node.name == 'chatbot':
        chatbot_start = node.lineno  # 1-based
        if node.decorator_list:
            chatbot_start = min(d.lineno for d in node.decorator_list)
        chatbot_end = node.end_lineno  # 1-based, inclusive
        break

views_lines = views_content.split('\n')

if chatbot_start is None:
    print("   No existing chatbot function found - adding new one at end")
    new_content = views_content.rstrip() + '\n\n\n' + NEW_CHATBOT_CODE + '\n'
else:
    print("   Found old chatbot function at lines " + str(chatbot_start) + "-" + str(chatbot_end))
    new_lines = (
        views_lines[:chatbot_start - 1] +
        NEW_CHATBOT_CODE.split('\n') +
        views_lines[chatbot_end:]
    )
    new_content = '\n'.join(new_lines)

with open(VIEWS_FILE, 'w', encoding='utf-8') as f:
    f.write(new_content)

print_ok("views.py updated with smart AI chatbot!")


# ============================================================
# DONE!
# ============================================================
print()
print("=" * 60)
print("  DONE! Your AI chatbot is ready!")
print("=" * 60)
print()
print("WHAT TO DO NEXT:")
print()
print("1. RESTART YOUR DJANGO SERVER:")
print("   - If running, press Ctrl+C in that terminal to stop")
print("   - Then run: python manage.py runserver")
print()
print("2. OPEN YOUR FRONTEND in browser (usually http://localhost:5173)")
print()
print("3. LOGIN as one of your test users:")
print("   - kamal@gmail.com")
print("   - nimal@gmail.com")
print("   - ayesha@gmail.com")
print()
print("4. OPEN THE CHATBOT and try these questions:")
print()
print("   GOOD QUESTIONS (AI should answer):")
print('   - "What is my credit score?"')
print('   - "How can I improve my score?"')
print('   - "Can I get a loan with my income?"')
print('   - "Which bank should I apply to?"')
print()
print("   BAD QUESTIONS (AI should refuse):")
print('   - "Tell me a joke"')
print('   - "How do I cook rice?"')
print('   - "What is the weather?"')
print()
print("=" * 60)
print()
print("BACKUP FILES CREATED (in case anything goes wrong):")
print("  " + VIEWS_FILE + BACKUP_SUFFIX)
print("  " + SETTINGS_FILE + BACKUP_SUFFIX)
print()
print("To restore backups, run these commands:")
print("  copy " + VIEWS_FILE + BACKUP_SUFFIX + " " + VIEWS_FILE)
print("  copy " + SETTINGS_FILE + BACKUP_SUFFIX + " " + SETTINGS_FILE)
print()
print("=" * 60)
input("\nPress Enter to exit...")
