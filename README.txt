SINAGTALA SKIN CLINIC LANDING PAGE

Quickest way to view it: double-click index.html.

To use a local server, open a terminal in this folder and run:
  Mac:      python3 -m http.server 8000
  Windows:  py -m http.server 8000
Then open http://localhost:8000 (press Ctrl+C in the terminal to stop).

index.html   page content
styles.css   all styles (every class starts with gu-)
images/      images and icons exported from Figma


EMAILS (emails/ folder)

email-1-guide-delivery.html   right after sign-up
email-2-skin-concerns.html    2 days after email 1
email-3-safety-questions.html 3 days after email 2
email-4-cost-and-prep.html    3 days after email 3
email-template-blank.html     starting point for new emails

Paste each file into HighLevel's email code editor (HTML), not a page section.
Subject and preview text are set in HighLevel:
  1  Your guide is here: Facial, Peel, or Laser? | Open it on your phone and read it in your own time.
  2  A simple first step for your skin | All you need is a mirror and some daylight.
  3  One question to ask before any treatment | Especially helpful if your skin marks easily.
  4  The price per session isn't the whole cost | Here's a simple way to work out the likely total.

Create these custom values in HighLevel before sending (Settings > Custom Values):
  Phone Guide Link      {{custom_values.phone_guide_link}}
  Print Guide Link      {{custom_values.print_guide_link}}
  Privacy Notice Link   {{custom_values.privacy_notice_link}}
  Sender Name           {{custom_values.sender_name}}
The first name and unsubscribe link are filled in by HighLevel. Send a test email to
check every link, including Unsubscribe, before turning the emails on.
