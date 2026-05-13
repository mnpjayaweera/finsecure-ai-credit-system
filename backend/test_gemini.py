"""
=============================================================
FinSecure - Gemini AI Test Script
=============================================================
Purpose: Test if your Gemini API key works
         AND test the FinSecure topic filter
=============================================================

HOW TO USE:
1. Replace YOUR_API_KEY_HERE below with your real Gemini key
2. Save this file
3. Run: python test_gemini.py
4. You should see Gemini answer 2 questions
=============================================================
"""

from google import genai
from google.genai import types

# ============================================================
# STEP 1: PASTE YOUR API KEY HERE (between the quotes)
# ============================================================
API_KEY = "AIzaSyBKlCW_QiyccpnBB7eLwuGN1hnf7Ylmfjw"
# ============================================================


# System prompt - This is what makes Gemini focus on FinSecure only!
SYSTEM_PROMPT = """You are FinSecure AI Assistant.
FinSecure is a Sri Lankan credit scoring application that helps small 
business owners understand their credit score, finances, and loan options.

YOUR RULES:
1. ONLY answer questions about these topics:
   - Credit scoring and credit risk
   - Business loans and bank loans
   - Personal and business finance
   - Income, expenses, and savings
   - Sri Lankan banks and banking
   - Small business advice
   - FinSecure app features
   
2. If user asks about ANY other topic (cooking, sports, weather, 
   jokes, politics, etc.), politely refuse with this message:
   "Sorry, I can only help with FinSecure topics like credit scores, 
   loans, and business finance. How can I help you with that?"

3. Keep answers SHORT (2-4 sentences), friendly, and clear.

4. Use simple English. Users may not be native English speakers.

5. Use LKR (Sri Lankan Rupees) for any money amounts.

6. Be encouraging and supportive — many users are first-time loan applicants.
"""


def ask_gemini(question):
    """Send a question to Gemini AI and get the answer"""
    client = genai.Client(api_key=API_KEY)
    
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT
        ),
        contents=question
    )
    return response.text


# ============================================================
# RUN THE TESTS
# ============================================================

print("=" * 60)
print("  FinSecure AI Chatbot - Test Script")
print("=" * 60)

# Check API key was set
if API_KEY == "YOUR_API_KEY_HERE":
    print("\n[ERROR] You forgot to paste your API key!")
    print("Open this file in Notepad and replace YOUR_API_KEY_HERE")
    print("with your real Gemini API key.")
    exit()

# Test 1: ON-TOPIC question (should answer normally)
print("\n[TEST 1] On-topic question (should ANSWER)")
print("-" * 60)
print("Q: What is a credit score and why is it important?")
print()
try:
    answer = ask_gemini("What is a credit score and why is it important?")
    print("A:", answer)
except Exception as e:
    print("ERROR:", e)
    print("\nIf you see an error, your API key may be wrong.")
    print("Check the key in Notepad and try again.")
    exit()

print("\n" + "-" * 60)

# Test 2: OFF-TOPIC question (should REFUSE)
print("\n[TEST 2] Off-topic question (should REFUSE)")
print("-" * 60)
print("Q: How do I cook chicken curry?")
print()
answer = ask_gemini("How do I cook chicken curry?")
print("A:", answer)

print("\n" + "=" * 60)
print("  Test complete! If both answers look correct,")
print("  your Gemini AI is ready for FinSecure!")
print("=" * 60)
