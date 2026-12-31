---
title: Submit a Story
---

<div class="alr-submit-page">

<div class="alr-submit-header">
  <div class="alr-eyebrow" style="margin-bottom:8px;">Archive of Lost Realities Initiative</div>
  <h1 class="alr-hero-title" style="margin-bottom:8px;">Submit a Story</h1>
  <p class="alr-hero-sub" style="margin-bottom:0;">
  Contributors may submit short fiction set in the Archive for review by the ALR Initiative. Every story starts from something on record: an echo, a reality or a device. Read <a href="/Stories/" class="internal">the stories</a> before completing this form, and ensure compliance with the <a href="/Protocols/Terms-of-Submission" class="internal">Submission Protocol</a> and <a href="/Protocols/License" class="internal">Archive Licensing Protocol</a>.
  </p>
</div>

<div class="alr-submit-notice">
  <div class="alr-submit-notice-dot"></div>
  <div>
    <div class="alr-submit-notice-title">Submission Review Policy</div>
    <div class="alr-submit-notice-text">All submissions enter a review queue and are evaluated by Archive Operations before they are added to the Stories page. Stories that contradict the record they are about may be returned for revision. The ALR Initiative reserves the right to decline any submission.</div>
  </div>
</div>

<form class="alr-submit-form" action="https://formspree.io/f/mgayqrql" method="POST">

  <div class="alr-submit-section">
    <div class="alr-submit-section-label">Identity</div>
    <div class="alr-submit-row">
      <div class="alr-submit-field">
        <label class="alr-submit-label" for="submitter-name">Submitter Name or Handle</label>
        <input class="alr-submit-input" type="text" id="submitter-name" name="submitter_name" placeholder="E. Maren" required />
      </div>
      <div class="alr-submit-field">
        <label class="alr-submit-label" for="submitter-email">Contact Email</label>
        <input class="alr-submit-input" type="email" id="submitter-email" name="submitter_email" placeholder="writer@example.com" required />
      </div>
    </div>
  </div>

  <div class="alr-submit-section">
    <div class="alr-submit-section-label">Story Details</div>
    <div class="alr-submit-row">
      <div class="alr-submit-field alr-submit-field-wide">
        <label class="alr-submit-label" for="story-title">Story Title</label>
        <input class="alr-submit-input" type="text" id="story-title" name="story_title" placeholder="e.g. Forty Doors" required />
      </div>
    </div>
    <div class="alr-submit-row">
      <div class="alr-submit-field alr-submit-field-wide">
        <label class="alr-submit-label" for="story-about">What Is It About?</label>
        <input class="alr-submit-input" type="text" id="story-about" name="story_about" placeholder="e.g. ECHO-128, R-052 or Lastlight Recorder. Use commas for more than one." required />
      </div>
    </div>
    <div class="alr-submit-row">
      <div class="alr-submit-field alr-submit-field-wide">
        <label class="alr-submit-label" for="story-line">One Line That Describes It</label>
        <input class="alr-submit-input" type="text" id="story-line" name="story_description" maxlength="200" placeholder="Shown under the title and on the Stories page." required />
      </div>
    </div>
  </div>

  <div class="alr-submit-section">
    <div class="alr-submit-section-label">The Story</div>
    <div class="alr-submit-field" style="margin-bottom:14px;">
      <label class="alr-submit-label" for="story-text">Story</label>
      <textarea class="alr-submit-textarea" id="story-text" name="story_text" rows="16" placeholder="Start a new line for each paragraph. Put --- on its own line for a break between scenes." required></textarea>
    </div>
    <div class="alr-submit-field">
      <label class="alr-submit-label" for="submitter-notes">Submitter Notes</label>
      <textarea class="alr-submit-textarea" id="submitter-notes" name="submitter_notes" rows="3" placeholder="Anything Archive Operations should know. This isn't published with the story."></textarea>
    </div>
  </div>

  <div class="alr-submit-section">
    <div class="alr-submit-section-label">Declaration</div>
    <div style="display:flex;align-items:flex-start;gap:10px;">
      <input class="alr-submit-checkbox" type="checkbox" id="declaration" name="declaration" required style="margin-top:3px;flex-shrink:0;accent-color:#cc785c;width:14px;height:14px;cursor:pointer;" />
      <label for="declaration" style="font-size:12px;color:#6b6860;line-height:1.6;cursor:pointer;text-align:left;">
      I confirm that this submission is my own original work and that I have reviewed and agree to the <a href="/Protocols/Terms-of-Submission" class="internal">Submission Protocol</a> and <a href="/Protocols/License" class="internal">Archive Licensing Protocol</a>. I acknowledge that submitted material may be modified, classified, and permanently archived by the ALR Initiative, and that submission does not guarantee inclusion.
      </label>
    </div>
  </div>

  <div class="alr-submit-actions">
    <button type="submit" class="alr-submit-btn">Submit for Review</button>
    <span class="alr-submit-hint">Submissions are reviewed by Archive Operations. You will not receive an automated confirmation.</span>
  </div>

</form>

</div>