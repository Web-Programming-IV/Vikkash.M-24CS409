# EXPERIMENT 05

## Title
Form Validation and Error Handling in React

## Aim
To validate values entered in React forms and provide field-specific error messages before updating the demonstration interface.

## Algorithm
1. Collect input values from the authentication, room-creation, and expense forms.
2. Pass the values to the corresponding validation function.
3. Check required fields, email format, password length and confirmation, positive expense amount, allowed category, selected member, and room-member details as applicable.
4. If validation errors exist, display them beside the corresponding fields and do not submit the form action.
5. If the values are valid, update the application state for the requested demonstration action.
6. Run the existing utility tests for validation rules and expense-balance calculations.

## Software Required
Node.js, npm, React, React DOM, Vite, JavaScript, HTML, CSS, and Node.js built-in `node:test` and `node:assert` modules.

## Program

### File 1: client/index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="SmartRoom helps roommates keep shared expenses clear and balanced."
    />
    <meta name="theme-color" content="#20233c" />
    <title>SmartRoom | Shared Expenses, Simplified</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### File 2: client/package.json

```json
{
  "name": "smartroom-exp5-client",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "node --test",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.3.1",
    "vite": "^8.4.3"
  }
}
```

### File 3: client/src/App.css

```css
.app-shell {
  min-height: 100vh;
  background: #f7f8fb;
}

.auth-page {
  display: grid;
  min-height: 100vh;
  grid-template-columns: minmax(420px, 1fr) minmax(470px, 0.88fr);
  background: #fff;
}

.auth-story {
  position: relative;
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  overflow: hidden;
  padding: 38px clamp(36px, 7vw, 100px) 28px;
  background: #20233c;
  color: #fff;
}

.auth-brand,
.sidebar-brand,
.mobile-auth-brand {
  position: relative;
  z-index: 1;
  display: inline-flex;
  width: fit-content;
  align-items: center;
  gap: 11px;
  color: inherit;
  font-size: 1.08rem;
  font-weight: 720;
  letter-spacing: -0.035em;
  text-decoration: none;
}

.brand-symbol {
  display: grid;
  width: 35px;
  height: 35px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 27%);
  border-radius: 12px;
  background: rgb(255 255 255 / 12%);
  color: #fff;
  font-family: Georgia, serif;
  font-size: 1.25rem;
  font-style: italic;
  font-weight: 700;
}

.auth-story .brand-symbol {
  border-color: rgb(255 255 255 / 18%);
  background: #8275e8;
}

.story-content {
  position: relative;
  z-index: 1;
  width: min(500px, 100%);
  margin: auto;
  padding: 60px 0;
}

.story-kicker,
.auth-step {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: #b8b9cf;
  font-size: 0.67rem;
  font-weight: 750;
  letter-spacing: 0.14em;
}

.story-kicker > span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #8de0c2;
  box-shadow: 0 0 12px rgb(141 224 194 / 55%);
}

.story-content h1 {
  max-width: 470px;
  margin: 22px 0 16px;
  color: #fff;
  font-size: clamp(2.7rem, 5vw, 4.25rem);
  font-weight: 550;
  letter-spacing: -0.065em;
  line-height: 1.03;
}

.story-content h1 span {
  color: #a9a0ff;
}

.story-content > p {
  max-width: 415px;
  margin: 0;
  color: #b9bbcc;
  font-size: 0.97rem;
  line-height: 1.75;
}

.story-preview {
  max-width: 440px;
  margin-top: 37px;
  padding: 20px 21px 17px;
  border: 1px solid rgb(255 255 255 / 13%);
  border-radius: 17px;
  background: rgb(255 255 255 / 7%);
  box-shadow: 0 22px 60px rgb(0 0 0 / 13%);
  backdrop-filter: blur(14px);
}

.preview-heading,
.preview-members {
  display: flex;
  align-items: center;
}

.preview-heading {
  gap: 11px;
}

.preview-room-icon {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 10%);
  border-radius: 12px;
  background: rgb(255 255 255 / 9%);
  color: #cac5ff;
  font-size: 1.35rem;
}

.preview-heading > span:nth-child(2) {
  display: grid;
  gap: 3px;
}

.preview-heading strong {
  color: #fff;
  font-size: 0.83rem;
}

.preview-heading small,
.preview-total span {
  color: #a8aabd;
  font-size: 0.72rem;
}

.preview-live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  padding: 6px 9px;
  border-radius: 999px;
  background: rgb(141 224 194 / 11%);
  color: #a7ebd2;
  font-size: 0.65rem;
  font-weight: 650;
}

.preview-live i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8de0c2;
}

.preview-total {
  display: grid;
  gap: 5px;
  margin-top: 20px;
  padding: 15px 0;
  border-top: 1px solid rgb(255 255 255 / 11%);
  border-bottom: 1px solid rgb(255 255 255 / 11%);
}

.preview-total strong {
  color: #fff;
  font-size: 1.75rem;
  font-weight: 600;
  letter-spacing: -0.04em;
}

.preview-members {
  padding-top: 15px;
}

.preview-members .avatar + .avatar {
  margin-left: -8px;
  border: 2px solid #35364f;
}

.preview-member-text {
  margin-left: 12px;
  color: #c4c5d3;
  font-size: 0.73rem;
}

.story-footer,
.auth-bottom-note {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  color: #9fa1b5;
  font-size: 0.67rem;
}

.story-footer > span:last-child {
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.story-footer b,
.auth-bottom-note b {
  padding: 0 4px;
  color: #a9a0ff;
}

.story-orb {
  position: absolute;
  z-index: 0;
  width: 320px;
  height: 320px;
  border: 1px solid rgb(255 255 255 / 5%);
  border-radius: 50%;
  pointer-events: none;
}

.story-orb-one {
  top: -165px;
  right: -120px;
  box-shadow:
    0 0 0 38px rgb(255 255 255 / 2%),
    0 0 0 78px rgb(255 255 255 / 2%);
}

.story-orb-two {
  right: -175px;
  bottom: -240px;
  width: 410px;
  height: 410px;
  border-color: rgb(169 160 255 / 10%);
  box-shadow: 0 0 0 44px rgb(169 160 255 / 3%);
}

.auth-panel {
  display: flex;
  min-height: 100vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 42px clamp(34px, 6vw, 92px) 24px;
  color: #293047;
}

.auth-form-wrap {
  width: min(390px, 100%);
  margin: auto;
  padding: 34px 0;
}

.mobile-auth-brand {
  display: none;
  margin-bottom: 36px;
  color: #292d48;
}

.mobile-auth-brand .brand-symbol {
  border-color: #e7e4ff;
  background: #8275e8;
}

.auth-heading {
  margin-bottom: 27px;
}

.auth-step {
  color: #7771ba;
  font-size: 0.64rem;
}

.auth-heading h2 {
  margin: 12px 0 8px;
  color: #272b45;
  font-size: clamp(1.7rem, 2.4vw, 2.12rem);
  font-weight: 650;
  letter-spacing: -0.052em;
  line-height: 1.18;
}

.auth-heading p {
  margin: 0;
  color: #85899c;
  font-size: 0.87rem;
  line-height: 1.6;
}

.auth-form,
.auth-field {
  display: grid;
}

.auth-form {
  gap: 16px;
}

.auth-field {
  gap: 8px;
  color: #41465c;
  font-size: 0.77rem;
  font-weight: 650;
}

.auth-field input {
  width: 100%;
  min-height: 47px;
  padding: 0 13px;
  border: 1px solid #e1e3eb;
  border-radius: 9px;
  outline: none;
  background: #fff;
  color: #2a2e47;
  font: inherit;
  font-size: 0.82rem;
  transition:
    border-color 150ms ease,
    box-shadow 150ms ease;
}

.auth-field input::placeholder {
  color: #b2b5c2;
  font-weight: 400;
}

.auth-field input:focus,
.field input:focus,
.field select:focus {
  border-color: #8178e7;
  box-shadow: 0 0 0 3px rgb(129 120 231 / 13%);
}

.auth-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: -1px;
  color: #85899c;
  font-size: 0.73rem;
}

.remember-option {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.remember-option input {
  width: 14px;
  height: 14px;
  accent-color: #766bdb;
}

.forgot-link {
  color: #7169ce;
  font-weight: 650;
  cursor: default;
}

.auth-submit,
.primary-button {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 0;
  border-radius: 9px;
  background: #7168d5;
  color: #fff;
  cursor: pointer;
  font: inherit;
  font-size: 0.84rem;
  font-weight: 680;
  transition:
    background 150ms ease,
    transform 150ms ease;
}

.auth-submit {
  width: 100%;
  margin-top: 3px;
}

.auth-submit span,
.primary-button span {
  font-size: 1rem;
  transition: transform 150ms ease;
}

.auth-submit:hover,
.primary-button:hover {
  background: #6057c5;
}

.auth-submit:hover span,
.primary-button:hover span {
  transform: translateX(3px);
}

.auth-submit:active,
.primary-button:active {
  transform: translateY(1px);
}

.auth-switch {
  margin: 22px 0 0;
  color: #85899c;
  font-size: 0.77rem;
  text-align: center;
}

.auth-switch button {
  padding: 0;
  border: 0;
  background: transparent;
  color: #7169ce;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
}

.auth-demo-note {
  margin: 24px 0 0;
  padding: 12px 13px;
  border: 1px solid #eeecfb;
  border-radius: 9px;
  background: #faf9ff;
  color: #777b91;
  font-size: 0.69rem;
  line-height: 1.55;
}

.auth-demo-note span {
  margin-right: 5px;
  color: #756bd8;
}

.auth-bottom-note {
  width: min(390px, 100%);
  margin-top: auto;
  color: #a1a4b2;
  font-size: 0.66rem;
}

.auth-bottom-note b {
  color: #a1a4b2;
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 2;
  display: flex;
  width: 248px;
  flex-direction: column;
  padding: 27px 18px 16px;
  border-right: 1px solid #ececf2;
  background: #fff;
}

.sidebar-brand {
  margin: 0 0 39px 5px;
  color: #292d48;
  font-size: 1.04rem;
}

.sidebar .brand-symbol {
  width: 33px;
  height: 33px;
  border: 0;
  background: #7168d5;
}

.sidebar-label {
  margin: 0 0 10px 9px;
  color: #a0a3b2;
  font-size: 0.59rem;
  font-weight: 750;
  letter-spacing: 0.14em;
}

.side-nav {
  display: grid;
  gap: 4px;
}

.side-link {
  display: flex;
  min-height: 41px;
  align-items: center;
  gap: 11px;
  padding: 0 10px;
  border-radius: 8px;
  color: #777b8f;
  font-size: 0.78rem;
  font-weight: 590;
  text-decoration: none;
  transition:
    background 150ms ease,
    color 150ms ease;
}

.side-link:hover {
  background: #f8f7ff;
  color: #6259c4;
}

.side-link-active {
  background: #f1efff;
  color: #6259c4;
  font-weight: 680;
}

.side-icon {
  display: grid;
  width: 20px;
  place-items: center;
  font-size: 1.05rem;
}

.side-link-count {
  display: grid;
  min-width: 21px;
  height: 21px;
  place-items: center;
  margin-left: auto;
  border-radius: 7px;
  background: #fff;
  color: #777b8f;
  font-size: 0.64rem;
}

.mobile-logout {
  display: none;
}

.rooms-label {
  margin-top: 34px;
}

.room-switcher {
  display: flex;
  min-height: 53px;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
  border: 1px solid #ececf3;
  border-radius: 9px;
  background: #fff;
  color: #32364e;
  text-align: left;
  cursor: default;
}

.room-switcher-icon {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 9px;
  background: #f3f0ff;
  color: #786ed7;
  font-size: 1.08rem;
}

.room-switcher > span:nth-child(2) {
  display: grid;
  gap: 3px;
}

.room-switcher strong,
.profile-copy strong {
  color: #41455b;
  font-size: 0.71rem;
  font-weight: 670;
}

.room-switcher small,
.profile-copy small {
  color: #9b9eae;
  font-size: 0.63rem;
}

.room-chevron {
  margin-left: auto;
  color: #9b9eae;
}

.sidebar-bottom {
  margin-top: auto;
}

.sidebar-help {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 15px;
  padding: 13px 10px;
  border: 1px solid #efeff4;
  border-radius: 9px;
  color: #8e91a1;
  font-size: 0.73rem;
}

.help-mark {
  display: grid;
  width: 24px;
  height: 24px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: #f5f4fb;
  color: #766cd3;
  font-weight: 750;
}

.sidebar-help > span:nth-child(2) {
  display: grid;
  gap: 3px;
}

.sidebar-help strong {
  color: #55596f;
  font-size: 0.66rem;
}

.sidebar-help small {
  color: #a0a3b2;
  font-size: 0.6rem;
}

.sidebar-help > span:last-child {
  margin-left: auto;
}

.profile-row {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 14px 3px 1px;
  border-top: 1px solid #efeff4;
}

.profile-copy {
  display: grid;
  gap: 3px;
}

.logout-button {
  width: 30px;
  height: 30px;
  margin-left: auto;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #9699a9;
  cursor: pointer;
  font-size: 1rem;
}

.logout-button:hover {
  background: #f5f4fb;
  color: #6259c4;
}

.avatar {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid transparent;
  border-radius: 50%;
  font-size: 0.63rem;
  font-weight: 760;
}

.avatar-violet {
  border-color: #e6e1ff;
  background: #f0edff;
  color: #7163ca;
}

.avatar-blue {
  border-color: #dceafa;
  background: #eaf3ff;
  color: #4c7fb5;
}

.avatar-peach {
  border-color: #f7e5d9;
  background: #fff0e7;
  color: #be7759;
}

.avatar-green {
  border-color: #dcefe5;
  background: #eaf7f0;
  color: #4b9371;
}

.workspace {
  width: min(1370px, calc(100% - 248px));
  min-height: 100vh;
  margin-left: 248px;
  padding: 39px clamp(28px, 4vw, 62px) 25px;
}

.workspace-header,
.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
}

.workspace-header {
  margin-bottom: 27px;
}

.eyebrow {
  margin: 0 0 9px;
  color: #9699a9;
  font-size: 0.62rem;
  font-weight: 760;
  letter-spacing: 0.13em;
}

.workspace-header h1 {
  margin: 0;
  color: #30344d;
  font-size: clamp(1.75rem, 2.5vw, 2.2rem);
  font-weight: 650;
  letter-spacing: -0.055em;
}

.workspace-header h1 span {
  color: #eead6d;
  font-size: 0.76em;
  vertical-align: 10%;
}

.page-description {
  margin: 7px 0 0;
  color: #9093a3;
  font-size: 0.81rem;
}

.invite-button {
  display: inline-flex;
  min-height: 39px;
  align-items: center;
  gap: 8px;
  padding: 0 13px;
  border: 1px solid #e5e3f2;
  border-radius: 8px;
  background: #fff;
  color: #625ab6;
  cursor: pointer;
  font: inherit;
  font-size: 0.72rem;
  font-weight: 650;
  white-space: nowrap;
}

.invite-button:hover {
  border-color: #cfcaf2;
  background: #faf9ff;
}

.invite-button > span {
  font-size: 1.1rem;
  line-height: 1;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}

.summary-card,
.member-card,
.panel {
  border: 1px solid #edecf2;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 3px 14px rgb(38 42 71 / 2.5%);
}

.summary-card {
  display: flex;
  min-height: 119px;
  align-items: flex-start;
  gap: 13px;
  padding: 18px;
}

.summary-icon {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 10px;
  font-size: 1.07rem;
  font-weight: 680;
}

.icon-lilac {
  background: #f1efff;
  color: #7469ce;
}

.icon-mint {
  background: #eaf7f1;
  color: #499978;
}

.icon-peach {
  background: #fff1e9;
  color: #c67f5c;
}

.summary-copy {
  display: grid;
  min-width: 0;
  gap: 5px;
}

.summary-label {
  color: #9295a4;
  font-size: 0.69rem;
  font-weight: 570;
}

.summary-copy > strong {
  overflow: hidden;
  color: #34384f;
  font-size: clamp(1.08rem, 1.5vw, 1.35rem);
  font-weight: 670;
  letter-spacing: -0.035em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-caption {
  color: #a1a4b2;
  font-size: 0.66rem;
}

.positive {
  color: #3a9975 !important;
}

.negative {
  color: #c87969 !important;
}

.summary-card-members {
  position: relative;
}

.mini-avatars {
  display: flex;
  margin: 4px 0 0 auto;
  padding-left: 5px;
}

.mini-avatars .avatar {
  width: 27px;
  height: 27px;
  margin-left: -6px;
  border: 2px solid #fff;
  font-size: 0.48rem;
}

.members-section {
  margin-top: 31px;
}

.section-heading {
  margin-bottom: 14px;
}

.section-heading h2 {
  margin: 0;
  color: #34384f;
  font-size: 1rem;
  font-weight: 690;
  letter-spacing: -0.025em;
}

.section-heading p {
  margin: 5px 0 0;
  color: #9a9dac;
  font-size: 0.72rem;
}

.subtle-link {
  color: #7770c5;
  font-size: 0.7rem;
  font-weight: 630;
  text-decoration: none;
  white-space: nowrap;
}

.subtle-link:hover {
  color: #5148ad;
}

.subtle-link span {
  padding-left: 3px;
}

.member-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.member-card {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
  padding: 14px 12px;
}

.member-card .avatar {
  width: 34px;
  height: 34px;
}

.member-info,
.member-balance {
  display: grid;
  min-width: 0;
  gap: 4px;
}

.member-info {
  flex: 1 1 auto;
}

.member-info strong {
  overflow: hidden;
  color: #4b4f64;
  font-size: 0.68rem;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.member-info small,
.member-balance small {
  color: #a0a3b0;
  font-size: 0.59rem;
}

.member-balance {
  flex: 0 0 auto;
  justify-items: end;
}

.member-balance strong {
  font-size: 0.66rem;
  font-weight: 680;
  white-space: nowrap;
}

.expenses-section {
  margin-top: 34px;
  scroll-margin-top: 22px;
}

.period-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 10px;
  border: 1px solid #e9e8ef;
  border-radius: 7px;
  background: #fff;
  color: #818496;
  font-size: 0.66rem;
  font-weight: 600;
}

.period-pill span {
  font-size: 0.9rem;
}

.expense-layout {
  display: grid;
  grid-template-columns: minmax(250px, 0.72fr) minmax(0, 1.8fr);
  align-items: start;
  gap: 14px;
}

.expense-form-panel {
  padding: 18px;
  scroll-margin-top: 30px;
}

.form-panel-heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 18px;
}

.form-heading-icon {
  display: grid;
  width: 29px;
  height: 29px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  background: #f1efff;
  color: #7168ce;
  font-size: 1.13rem;
}

.form-panel-heading h3,
.history-heading h3 {
  margin: 0;
  color: #41455b;
  font-size: 0.8rem;
  font-weight: 690;
}

.form-panel-heading p,
.history-heading p {
  margin: 4px 0 0;
  color: #9b9eac;
  font-size: 0.64rem;
  line-height: 1.5;
}

.expense-form {
  display: grid;
  gap: 13px;
}

.field {
  display: grid;
  min-width: 0;
  gap: 6px;
  color: #62667b;
  font-size: 0.64rem;
  font-weight: 640;
}

.field input,
.field select,
.category-filter {
  min-width: 0;
  height: 38px;
  padding: 0 10px;
  border: 1px solid #e5e5ed;
  border-radius: 7px;
  outline: none;
  background: #fff;
  color: #51556b;
  font: inherit;
  font-size: 0.68rem;
  transition:
    border-color 150ms ease,
    box-shadow 150ms ease;
}

.field input::placeholder {
  color: #b0b2bd;
}

.field input:focus,
.field select:focus {
  border-color: #8178e7;
  box-shadow: 0 0 0 3px rgb(129 120 231 / 13%);
}

.field select {
  cursor: pointer;
}

.form-field-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}

.field input[type="date"] {
  padding-right: 6px;
  font-size: 0.62rem;
}

.split-note {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 9px 10px;
  border-radius: 7px;
  background: #f8f7ff;
  color: #7770bc;
  font-size: 0.62rem;
}

.split-note span {
  color: #8f84e2;
}

.expense-form-actions {
  display: flex;
  gap: 8px;
}

.primary-button {
  min-height: 39px;
  flex: 1 1 auto;
  justify-content: space-between;
  padding: 0 12px;
  border-radius: 7px;
  font-size: 0.68rem;
}

.primary-button span {
  font-size: 0.9rem;
}

.cancel-button {
  padding: 0 10px;
  border: 1px solid #e6e5ec;
  border-radius: 7px;
  background: #fff;
  color: #74778a;
  cursor: pointer;
  font: inherit;
  font-size: 0.67rem;
}

.cancel-button:hover {
  background: #f8f8fb;
}

.history-panel {
  min-width: 0;
  overflow: hidden;
}

.history-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 17px 17px 14px;
}

.category-filter {
  width: auto;
  max-width: 145px;
  height: 32px;
  padding: 0 8px;
  color: #73778b;
  cursor: pointer;
  font-size: 0.62rem;
}

.table-scroll {
  overflow-x: auto;
}

.expense-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.expense-table thead {
  background: #fafafd;
}

.expense-table th {
  padding: 10px 9px;
  color: #a0a3b0;
  font-size: 0.56rem;
  font-weight: 720;
  letter-spacing: 0.055em;
  text-transform: uppercase;
  white-space: nowrap;
}

.expense-table th:first-child,
.expense-table td:first-child {
  padding-left: 17px;
}

.expense-table th:last-child,
.expense-table td:last-child {
  padding-right: 12px;
}

.expense-table td {
  height: 55px;
  padding: 7px 9px;
  border-top: 1px solid #f0f0f4;
  color: #7d8091;
  font-size: 0.64rem;
  white-space: nowrap;
}

.expense-table td:first-child {
  display: flex;
  align-items: center;
  gap: 9px;
}

.category-mark {
  display: grid;
  width: 29px;
  height: 29px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  font-size: 0.66rem;
  font-weight: 730;
}

.category-rent {
  background: #f1efff;
  color: #796dd0;
}

.category-groceries {
  background: #eaf7ef;
  color: #559a70;
}

.category-electricity {
  background: #fff4e5;
  color: #c28b40;
}

.category-wi-fi {
  background: #eaf3ff;
  color: #5685bd;
}

.expense-title-cell {
  display: grid;
  min-width: 0;
  gap: 3px;
}

.expense-title-cell strong {
  max-width: 145px;
  overflow: hidden;
  color: #55596e;
  font-size: 0.64rem;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.expense-title-cell small {
  color: #a0a3b1;
  font-size: 0.58rem;
}

.paid-by-cell,
.date-cell {
  color: #848798 !important;
}

.amount-heading,
.amount-cell {
  text-align: right;
}

.amount-cell {
  color: #51556b !important;
  font-weight: 680;
}

.row-actions {
  display: flex;
  justify-content: flex-end;
  gap: 3px;
}

.row-actions button {
  display: grid;
  width: 27px;
  height: 27px;
  place-items: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #999cac;
  cursor: pointer;
  font: inherit;
  font-size: 0.9rem;
}

.row-actions button:hover {
  background: #f2f0ff;
  color: #6b61c9;
}

.row-actions button:last-child:hover {
  background: #fff0ef;
  color: #c87969;
}

.history-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 17px;
  border-top: 1px solid #f0f0f4;
  color: #a1a4b1;
  font-size: 0.59rem;
}

.table-empty-state {
  display: grid;
  min-height: 190px;
  align-content: center;
  justify-items: center;
  gap: 7px;
  color: #85899b;
  text-align: center;
}

.table-empty-state > span {
  color: #8b81df;
  font-size: 1.5rem;
}

.table-empty-state strong {
  color: #575b70;
  font-size: 0.74rem;
}

.table-empty-state p {
  margin: 0;
  font-size: 0.65rem;
}

.workspace-footer {
  margin-top: 19px;
  color: #a4a6b3;
  font-size: 0.61rem;
  text-align: center;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid rgb(129 120 231 / 33%);
  outline-offset: 2px;
}

@media (max-width: 1180px) {
  .sidebar {
    width: 218px;
  }

  .workspace {
    width: calc(100% - 218px);
    margin-left: 218px;
    padding-right: 27px;
    padding-left: 27px;
  }

  .member-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .expense-layout {
    grid-template-columns: minmax(230px, 0.8fr) minmax(0, 1.55fr);
  }

  .expense-table th:nth-child(3),
  .expense-table td:nth-child(3) {
    display: none;
  }
}

@media (max-width: 900px) {
  .auth-page {
    grid-template-columns: minmax(330px, 0.86fr) minmax(390px, 1fr);
  }

  .auth-story {
    padding-right: 32px;
    padding-left: 32px;
  }

  .story-footer > span:last-child {
    display: none;
  }

  .sidebar {
    width: 72px;
    align-items: center;
    padding: 21px 9px 14px;
  }

  .sidebar-brand {
    margin: 0 0 34px;
  }

  .sidebar-brand > span:last-child,
  .sidebar-label,
  .side-link:not(.side-link-active),
  .side-link-active {
    font-size: 0;
  }

  .sidebar-brand .brand-symbol {
    width: 38px;
    height: 38px;
  }

  .side-nav {
    width: 100%;
    justify-items: center;
  }

  .side-link {
    width: 48px;
    justify-content: center;
    padding: 0;
  }

  .side-icon {
    font-size: 1.2rem;
  }

  .rooms-label,
  .room-switcher,
  .sidebar-help,
  .profile-copy {
    display: none;
  }

  .logout-button {
    display: grid;
    place-items: center;
  }

  .sidebar-bottom {
    width: 100%;
  }

  .profile-row {
    justify-content: center;
    padding-top: 12px;
  }

  .workspace {
    width: calc(100% - 72px);
    margin-left: 72px;
    padding-right: 24px;
    padding-left: 24px;
  }

  .expense-layout {
    grid-template-columns: 1fr;
  }

  .expense-form-panel {
    max-width: none;
  }

  .expense-table th:nth-child(3),
  .expense-table td:nth-child(3) {
    display: table-cell;
  }
}

@media (max-width: 680px) {
  .auth-page {
    display: block;
    min-height: 100vh;
  }

  .auth-story {
    display: none;
  }

  .auth-panel {
    min-height: 100vh;
    justify-content: flex-start;
    padding: 27px 23px 20px;
  }

  .auth-form-wrap {
    width: min(420px, 100%);
    margin: 0 auto;
    padding: 0;
  }

  .mobile-auth-brand {
    display: inline-flex;
    margin-bottom: 50px;
  }

  .auth-heading {
    margin-bottom: 24px;
  }

  .auth-heading h2 {
    font-size: 1.8rem;
  }

  .auth-bottom-note {
    width: min(420px, 100%);
    padding-top: 32px;
  }

  .sidebar {
    position: sticky;
    inset: 0 0 auto;
    width: 100%;
    height: 60px;
    flex-direction: row;
    justify-content: space-between;
    padding: 0 16px;
    border-right: 0;
    border-bottom: 1px solid #ececf2;
  }

  .sidebar-brand {
    margin: 0;
    font-size: 0.91rem;
  }

  .sidebar-brand .brand-symbol {
    width: 31px;
    height: 31px;
  }

  .side-nav {
    display: flex;
    width: auto;
    gap: 5px;
  }

  .side-link {
    width: 37px;
    min-height: 37px;
  }

  .side-icon {
    font-size: 1rem;
  }

  .mobile-logout {
    display: grid;
    width: 37px;
    height: 37px;
    place-items: center;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #777b8f;
    cursor: pointer;
    font: inherit;
    font-size: 1rem;
  }

  .mobile-logout:hover {
    background: #f1efff;
    color: #6259c4;
  }

  .sidebar-bottom {
    display: none;
  }

  .workspace {
    width: 100%;
    min-height: auto;
    margin-left: 0;
    padding: 25px 17px 20px;
  }

  .workspace-header {
    align-items: flex-start;
    margin-bottom: 21px;
  }

  .workspace-header h1 {
    font-size: 1.55rem;
  }

  .workspace-header .page-description {
    max-width: 270px;
    font-size: 0.73rem;
  }

  .invite-button {
    width: 38px;
    min-width: 38px;
    height: 38px;
    justify-content: center;
    overflow: hidden;
    padding: 0;
    font-size: 0;
  }

  .invite-button > span {
    font-size: 1.2rem;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 9px;
  }

  .summary-card {
    min-height: 87px;
    align-items: center;
    padding: 13px 15px;
  }

  .summary-icon {
    width: 34px;
    height: 34px;
  }

  .summary-copy {
    grid-template-columns: auto 1fr;
    align-items: baseline;
    column-gap: 12px;
  }

  .summary-label {
    grid-column: 1 / -1;
  }

  .summary-copy > strong {
    font-size: 1.1rem;
  }

  .summary-caption {
    font-size: 0.62rem;
  }

  .members-section,
  .expenses-section {
    margin-top: 27px;
  }

  .member-grid {
    grid-template-columns: 1fr;
    gap: 8px;
  }

  .member-card {
    padding: 11px 13px;
  }

  .section-heading {
    align-items: flex-start;
  }

  .section-heading h2 {
    font-size: 0.94rem;
  }

  .period-pill {
    padding: 6px 8px;
    font-size: 0.58rem;
  }

  .expense-form-panel {
    padding: 15px;
  }

  .history-heading {
    align-items: flex-start;
    padding: 14px 13px 12px;
  }

  .expense-table {
    min-width: 100%;
    table-layout: fixed;
  }

  .expense-table th:nth-child(1),
  .expense-table td:nth-child(1) {
    width: 43%;
  }

  .expense-table th:nth-child(2),
  .expense-table td:nth-child(2) {
    width: 22%;
  }

  .expense-table th:nth-child(4),
  .expense-table td:nth-child(4) {
    width: 22%;
  }

  .expense-table th:nth-child(5),
  .expense-table td:nth-child(5) {
    width: 13%;
  }

  .expense-table td:nth-child(2) {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .expense-table td:nth-child(4) {
    padding-right: 4px;
    padding-left: 4px;
    font-size: 0.57rem;
  }

  .expense-table td:last-child {
    padding-right: 4px;
    padding-left: 0;
  }

  .row-actions {
    gap: 0;
  }

  .row-actions button {
    width: 24px;
    height: 26px;
  }

  .expense-table th:nth-child(3),
  .expense-table td:nth-child(3) {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}

.auth-field input[aria-invalid="true"],
.field input[aria-invalid="true"],
.field select[aria-invalid="true"] {
  border-color: #cf756d;
  background-color: #fffafa;
}

.field-error {
  display: block;
  color: #b94f4a;
  font-size: 0.68rem;
  font-weight: 500;
  line-height: 1.4;
}

.sidebar-create-room {
  min-height: 34px;
  margin-top: 8px;
  padding: 0 9px;
  border: 0;
  border-radius: 7px;
  background: #f8f7ff;
  color: #7168c7;
  cursor: pointer;
  font-size: 0.68rem;
  font-weight: 650;
  text-align: left;
}

.sidebar-create-room:hover,
.add-roommate-button:hover {
  background: #f0eeff;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 10;
  display: grid;
  overflow: auto;
  place-items: center;
  padding: 24px;
  background: rgb(29 31 52 / 45%);
  backdrop-filter: blur(3px);
}

.room-modal {
  width: min(590px, 100%);
  max-height: min(820px, calc(100vh - 48px));
  overflow-y: auto;
  padding: 25px;
  border: 1px solid #eeedf4;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 24px 80px rgb(22 24 48 / 22%);
}

.modal-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 22px;
}

.modal-heading h2 {
  margin: 8px 0 5px;
  color: #30344d;
  font-size: 1.35rem;
  letter-spacing: -0.04em;
}

.modal-heading p {
  margin: 0;
  color: #85899c;
  font-size: 0.76rem;
  line-height: 1.5;
}

.modal-close,
.remove-roommate-button {
  display: grid;
  width: 31px;
  height: 31px;
  flex: 0 0 auto;
  place-items: center;
  border: 1px solid #eeedf3;
  border-radius: 8px;
  background: #fff;
  color: #85899a;
  cursor: pointer;
  font-size: 1.2rem;
}

.modal-close:hover,
.remove-roommate-button:hover {
  background: #fff4f3;
  color: #b94f4a;
}

.room-form,
.roommates-editor {
  display: grid;
  gap: 16px;
}

.roommates-editor {
  gap: 12px;
  padding: 15px;
  border: 1px solid #efeff4;
  border-radius: 11px;
  background: #fcfcfe;
}

.roommates-editor-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.roommates-editor-heading > div {
  display: grid;
  gap: 4px;
}

.roommates-editor-heading strong {
  color: #4b4f64;
  font-size: 0.76rem;
}

.roommates-editor-heading span {
  color: #9699a9;
  font-size: 0.65rem;
}

.add-roommate-button {
  min-height: 31px;
  padding: 0 9px;
  border: 1px solid #e8e6f4;
  border-radius: 7px;
  background: #fff;
  color: #7168c7;
  cursor: pointer;
  font-size: 0.65rem;
  font-weight: 650;
  white-space: nowrap;
}

.roommate-input-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 31px;
  align-items: end;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid #efeff4;
}

.roommate-input-row .field input,
.room-form > .field input {
  height: 40px;
  padding: 0 10px;
  border: 1px solid #e5e5ed;
  border-radius: 7px;
  outline: none;
  background: #fff;
  color: #51556b;
  font-size: 0.72rem;
}

.roommate-input-row .field {
  gap: 6px;
}

.remove-roommate-button {
  width: 31px;
  height: 31px;
  margin-bottom: 4px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 9px;
  padding-top: 3px;
}

.modal-actions .cancel-button {
  min-height: 39px;
  padding: 0 14px;
}

.modal-actions .primary-button {
  flex: 0 0 auto;
  min-width: 142px;
}

.expense-detail-row td {
  height: auto;
  padding: 0 17px 12px !important;
  border-top: 0;
  white-space: normal;
}

.expense-detail-row td > div {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  padding: 11px 12px;
  border-radius: 7px;
  background: #faf9ff;
  color: #777b8f;
  font-size: 0.62rem;
}

.expense-detail-row strong {
  color: #55596f;
  font-weight: 680;
}

.category-maintenance {
  background: #fff0e7;
  color: #be7759;
}

.category-other {
  background: #f0f2f6;
  color: #697087;
}

.toast {
  position: fixed;
  z-index: 12;
  top: 20px;
  right: 22px;
  display: flex;
  width: min(400px, calc(100vw - 32px));
  align-items: center;
  gap: 10px;
  padding: 12px 13px;
  border: 1px solid #dcefe5;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 12px 35px rgb(35 42 65 / 13%);
  color: #477d65;
}

.toast > span {
  display: grid;
  width: 25px;
  height: 25px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: #eaf7f0;
  font-weight: 750;
}

.toast p {
  flex: 1;
  margin: 0;
  font-size: 0.74rem;
  line-height: 1.4;
}

.toast button {
  width: 25px;
  height: 25px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #888d9e;
  cursor: pointer;
  font-size: 1.05rem;
}

.toast-error {
  border-color: #f0d7d4;
  color: #a64e49;
}

.toast-error > span {
  background: #fff0ef;
}

@media (max-width: 680px) {
  .modal-backdrop {
    align-items: start;
    padding: 12px;
  }

  .room-modal {
    max-height: calc(100vh - 24px);
    padding: 20px 16px;
  }

  .roommate-input-row {
    grid-template-columns: minmax(0, 1fr) 31px;
  }

  .roommate-input-row .field:first-child {
    grid-column: 1 / -1;
  }

  .roommate-input-row .field:nth-child(2) {
    grid-column: 1;
  }

  .roommate-input-row .remove-roommate-button {
    grid-column: 2;
    grid-row: 2;
  }

  .roommates-editor-heading {
    align-items: flex-start;
  }
}
```

### File 4: client/src/App.jsx

```jsx
import { useEffect, useState } from 'react'
import AuthScreen from './components/AuthScreen.jsx'
import CreateRoomModal from './components/CreateRoomModal.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import RoomMembers from './components/RoomMembers.jsx'
import Sidebar from './components/Sidebar.jsx'
import { calculateMemberBalances } from './utils/expenseSplit.js'
import './App.css'

const categoryNames = [
  'Rent',
  'Groceries',
  'Electricity',
  'Wi-Fi',
  'Maintenance',
  'Other',
]

const initialMembers = [
  { id: 'member-maya', name: 'Maya Patel', role: 'Room organizer', color: 'violet' },
  { id: 'member-noah', name: 'Noah Kim', role: 'Roommate', color: 'blue' },
  { id: 'member-sofia', name: 'Sofia Garcia', role: 'Roommate', color: 'peach' },
  { id: 'member-ethan', name: 'Ethan Brooks', role: 'Roommate', color: 'green' },
]

const initialExpenses = [
  { id: 'expense-rent', title: 'December rent', category: 'Rent', amount: 32000, paidBy: 'member-maya', date: '2026-12-01' },
  { id: 'expense-groceries', title: 'Weekly groceries', category: 'Groceries', amount: 2480.5, paidBy: 'member-ethan', date: '2026-12-04' },
  { id: 'expense-electricity', title: 'Electricity bill', category: 'Electricity', amount: 2180, paidBy: 'member-noah', date: '2026-12-08' },
  { id: 'expense-wifi', title: 'Monthly Wi-Fi', category: 'Wi-Fi', amount: 999, paidBy: 'member-sofia', date: '2026-12-10' },
  { id: 'expense-market', title: 'Household supplies', category: 'Groceries', amount: 735.25, paidBy: 'member-maya', date: '2026-12-12' },
]

function createEmptyExpense(memberId = '') {
  return {
    title: '',
    category: '',
    amount: '',
    paidBy: memberId,
    date: getTodayDate(),
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userName, setUserName] = useState('Maya Patel')
  const [roomName, setRoomName] = useState('Maple House')
  const [members, setMembers] = useState(initialMembers)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [formValues, setFormValues] = useState(() => createEmptyExpense(initialMembers[0].id))
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (!notice) return undefined

    const timeoutId = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timeoutId)
  }, [notice])

  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0)
  const memberBalances = calculateMemberBalances(members, expenses)
  const personalBalance =
    memberBalances.find((member) => member.name === userName)?.balance ?? 0

  function resetForm(memberId = members[0]?.id ?? '') {
    setEditingExpenseId(null)
    setFormValues(createEmptyExpense(memberId))
  }

  function handleAuthenticate(account) {
    if (account.name) {
      setUserName(account.name)
      setMembers((currentMembers) =>
        currentMembers.map((member, index) =>
          index === 0 ? { ...member, name: account.name } : member,
        ),
      )
    }
    if (account.roomName) setRoomName(account.roomName)
    setIsAuthenticated(true)
    setNotice({ type: 'success', message: `Welcome to SmartRoom, ${account.name || 'Maya'}!` })
  }

  function handleSaveExpense(expenseDetails) {
    const expense = { ...expenseDetails, amount: Number(expenseDetails.amount) }

    if (editingExpenseId) {
      setExpenses((currentExpenses) =>
        currentExpenses.map((item) =>
          item.id === editingExpenseId ? { ...item, ...expense } : item,
        ),
      )
      setNotice({ type: 'success', message: 'Expense details updated.' })
    } else {
      setExpenses((currentExpenses) => [
        { id: crypto.randomUUID(), ...expense },
        ...currentExpenses,
      ])
      setNotice({ type: 'success', message: 'Expense added and balances updated.' })
    }

    resetForm()
  }

  function handleEditExpense(expense) {
    setEditingExpenseId(expense.id)
    setFormValues({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
      date: expense.date,
    })
    document.getElementById('expense-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  function handleDeleteExpense(expenseId) {
    setExpenses((currentExpenses) =>
      currentExpenses.filter((expense) => expense.id !== expenseId),
    )

    if (editingExpenseId === expenseId) resetForm()
    setNotice({ type: 'success', message: 'Expense removed from this room.' })
  }

  function handleFormChange(field, value) {
    setFormValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  function handleCreateRoom(room) {
    const palette = ['blue', 'peach', 'green', 'violet']
    const organizer = {
      id: crypto.randomUUID(),
      name: userName,
      role: 'Room organizer',
      color: 'violet',
    }
    const invitedMembers = room.roommates.map((roommate, index) => ({
      id: crypto.randomUUID(),
      name: roommate.name,
      email: roommate.email,
      role: 'Roommate',
      color: palette[index % palette.length],
    }))

    setRoomName(room.roomName)
    setMembers([organizer, ...invitedMembers])
    setExpenses([])
    resetForm(organizer.id)
    setIsRoomModalOpen(false)
    setNotice({ type: 'success', message: `${room.roomName} is ready with ${invitedMembers.length} roommate${invitedMembers.length === 1 ? '' : 's'}.` })
  }

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticate={handleAuthenticate} />
  }

  return (
    <div className="app-shell">
      <Sidebar
        memberCount={members.length}
        onCreateRoom={() => setIsRoomModalOpen(true)}
        onLogout={() => {
          setIsAuthenticated(false)
          setNotice(null)
        }}
        roomName={roomName}
        userName={userName}
      />

      <main className="workspace">
        <header className="workspace-header" id="overview">
          <div>
            <p className="eyebrow">YOUR HOME / DECEMBER 2026</p>
            <h1>Good morning, {userName.split(' ')[0]} <span aria-hidden="true">✦</span></h1>
            <p className="page-description">
              Here&apos;s what&apos;s happening with your shared expenses.
            </p>
          </div>
          <button className="invite-button" type="button" onClick={() => setIsRoomModalOpen(true)}>
            <span aria-hidden="true">＋</span> Create room
          </button>
        </header>

        <section className="summary-grid" aria-label="Room expense summary">
          <article className="summary-card summary-card-total">
            <span className="summary-icon icon-lilac" aria-hidden="true">₹</span>
            <span className="summary-copy">
              <span className="summary-label">Total shared expenses</span>
              <strong>{formatCurrency(totalExpenses)}</strong>
              <span className="summary-caption">Across this household</span>
            </span>
          </article>
          <article className="summary-card summary-card-balance">
            <span className="summary-icon icon-mint" aria-hidden="true">↗</span>
            <span className="summary-copy">
              <span className="summary-label">Your balance</span>
              <strong className={personalBalance >= 0 ? 'positive' : 'negative'}>
                {formatCurrency(Math.abs(personalBalance))}
              </strong>
              <span className="summary-caption">
                {personalBalance >= 0 ? 'You are owed' : 'You owe the household'}
              </span>
            </span>
          </article>
          <article className="summary-card summary-card-members">
            <span className="summary-icon icon-peach" aria-hidden="true">♧</span>
            <span className="summary-copy">
              <span className="summary-label">Roommates</span>
              <strong>{members.length} members</strong>
              <span className="summary-caption">Sharing this space</span>
            </span>
            <div className="mini-avatars" aria-hidden="true">
              {members.map((member) => (
                <span className={`avatar avatar-${member.color}`} key={member.id}>
                  {getInitials(member.name)}
                </span>
              ))}
            </div>
          </article>
        </section>

        <section className="members-section" aria-labelledby="members-title">
          <div className="section-heading">
            <div>
              <h2 id="members-title">Your roommates</h2>
              <p>Everyone&apos;s share, all in one place.</p>
            </div>
            <a className="subtle-link" href="#expense-history">
              View activity <span aria-hidden="true">→</span>
            </a>
          </div>
          <RoomMembers members={memberBalances} />
        </section>

        <section className="expenses-section" id="expense-history">
          <div className="section-heading">
            <div>
              <h2>Expenses</h2>
              <p>Track what the household spends together.</p>
            </div>
            <span className="period-pill"><span aria-hidden="true">◷</span> December 2026</span>
          </div>

          <div className="expense-layout">
            <ExpenseForm
              categories={categoryNames}
              editingExpenseId={editingExpenseId}
              formValues={formValues}
              members={members}
              onCancel={() => resetForm()}
              onChange={handleFormChange}
              onSave={handleSaveExpense}
            />
            <ExpenseTable
              categories={categoryNames}
              expenses={expenses}
              members={members}
              onDelete={handleDeleteExpense}
              onEdit={handleEditExpense}
            />
          </div>
        </section>

        <footer className="workspace-footer">
          Demo data is kept in React state and resets when you refresh the page.
        </footer>
      </main>

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status" aria-live="polite">
          <span aria-hidden="true">{notice.type === 'success' ? '✓' : '!'}</span>
          <p>{notice.message}</p>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button>
        </div>
      )}

      {isRoomModalOpen && (
        <CreateRoomModal
          onClose={() => setIsRoomModalOpen(false)}
          onCreate={handleCreateRoom}
        />
      )}
    </div>
  )
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

function getTodayDate() {
  const today = new Date()
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

export default App
```

### File 5: client/src/components/AuthScreen.jsx

```jsx
import { useRef, useState } from 'react'
import { validateLogin, validateSignup } from '../utils/validation.js'

const emptyValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  roomName: '',
}

function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isSignup = mode === 'signup'

  function changeMode(nextMode) {
    setMode(nextMode)
    setValues(emptyValues)
    setErrors({})
    setHasSubmitted(false)
  }

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)

    if (hasSubmitted) {
      setErrors(isSignup ? validateSignup(nextValues) : validateLogin(nextValues))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = isSignup ? validateSignup(values) : validateLogin(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length || submittingRef.current) {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      onAuthenticate({
        name: isSignup ? values.name.trim() : '',
        email: values.email.trim(),
        roomName: isSignup ? values.roomName.trim() : '',
      })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <a className="auth-brand" href="#welcome" aria-label="SmartRoom home">
          <span className="brand-symbol" aria-hidden="true">S</span>
          <span>smartroom</span>
        </a>

        <div className="story-content">
          <span className="story-kicker"><span /> SHARED LIVING, SIMPLIFIED</span>
          <h1>Good homes run on <span>good balance.</span></h1>
          <p>
            The little things add up. Keep shared expenses clear, fair, and
            stress-free for everyone at home.
          </p>

          <div className="story-preview" aria-label="Sample roommate balances">
            <div className="preview-heading">
              <span className="preview-room-icon" aria-hidden="true">⌂</span>
              <span><strong>Maple House</strong><small>December overview</small></span>
              <span className="preview-live"><i /> Live demo</span>
            </div>
            <div className="preview-total">
              <span>Shared this month</span>
              <strong>₹38,394.75</strong>
            </div>
            <div className="preview-members">
              <span className="avatar avatar-violet">MP</span>
              <span className="avatar avatar-blue">NK</span>
              <span className="avatar avatar-peach">SG</span>
              <span className="avatar avatar-green">EB</span>
              <span className="preview-member-text">Your room, in sync.</span>
            </div>
          </div>
        </div>

        <div className="story-footer">
          <span>Made for happier shared homes</span>
          <span>PRIVATE BY DESIGN <b>·</b> SIMPLE BY NATURE</span>
        </div>
        <span className="story-orb story-orb-one" aria-hidden="true" />
        <span className="story-orb story-orb-two" aria-hidden="true" />
      </section>

      <section className="auth-panel" id="welcome">
        <div className="auth-form-wrap">
          <div className="mobile-auth-brand">
            <span className="brand-symbol" aria-hidden="true">S</span>
            smartroom
          </div>
          <div className="auth-heading">
            <span className="auth-step">{isSignup ? 'CREATE YOUR SPACE' : 'WELCOME BACK'}</span>
            <h2>{isSignup ? 'Make yourself at home.' : 'Your home, in balance.'}</h2>
            <p>
              {isSignup
                ? 'Set up your account to start sharing fairly.'
                : 'Sign in to pick up where your household left off.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <label className="auth-field">
                <span>Full name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Maya Patel"
                  value={values.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                />
                {errors.name && <span className="field-error" id="auth-name-error" role="alert">{errors.name}</span>}
              </label>
            )}
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
              />
              {errors.email && <span className="field-error" id="auth-email-error" role="alert">{errors.email}</span>}
            </label>
            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                value={values.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'auth-password-error' : undefined}
              />
              {errors.password && <span className="field-error" id="auth-password-error" role="alert">{errors.password}</span>}
            </label>
            {isSignup && (
              <>
                <label className="auth-field">
                  <span>Confirm password</span>
                  <input
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'auth-confirm-error' : undefined}
                  />
                  {errors.confirmPassword && <span className="field-error" id="auth-confirm-error" role="alert">{errors.confirmPassword}</span>}
                </label>
                <label className="auth-field">
                  <span>Room name</span>
                  <input
                    type="text"
                    name="roomName"
                    placeholder="e.g. Maple House"
                    value={values.roomName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.roomName)}
                    aria-describedby={errors.roomName ? 'auth-room-error' : undefined}
                  />
                  {errors.roomName && <span className="field-error" id="auth-room-error" role="alert">{errors.roomName}</span>}
                </label>
              </>
            )}
            {!isSignup && (
              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" name="remember" />
                  <span>Remember me</span>
                </label>
                <span className="forgot-link" title="Demo UI only">Forgot password?</span>
              </div>
            )}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Opening your room…' : isSignup ? 'Create account' : 'Sign in'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? 'Already part of a room?' : 'New to SmartRoom?'}{' '}
            <button type="button" onClick={() => changeMode(isSignup ? 'login' : 'signup')}>
              {isSignup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="auth-demo-note">
            <span aria-hidden="true">✳</span> This is a frontend demo. Valid details open
            the sample room; nothing is sent to a server.
          </p>
        </div>
        <div className="auth-bottom-note">
          <span>© 2026 SmartRoom</span>
          <span>Terms <b>·</b> Privacy</span>
        </div>
      </section>
    </main>
  )
}

export default AuthScreen
```

### File 6: client/src/components/CreateRoomModal.jsx

```jsx
import { useRef, useState } from 'react'
import { validateRoom } from '../utils/validation.js'

function createRoommate() {
  return { id: crypto.randomUUID(), name: '', email: '' }
}

function CreateRoomModal({ onClose, onCreate }) {
  const [roomName, setRoomName] = useState('')
  const [roommates, setRoommates] = useState([createRoommate()])
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  function updateRoomName(value) {
    setRoomName(value)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName: value, roommates }))
    }
  }

  function updateRoommate(id, field, value) {
    const nextRoommates = roommates.map((roommate) =>
      roommate.id === id ? { ...roommate, [field]: value } : roommate,
    )
    setRoommates(nextRoommates)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName, roommates: nextRoommates }))
    }
  }

  function removeRoommate(id) {
    const nextRoommates = roommates.filter((roommate) => roommate.id !== id)
    setRoommates(nextRoommates)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName, roommates: nextRoommates }))
    }
  }

  function addRoommate() {
    const nextRoommates = [...roommates, createRoommate()]
    setRoommates(nextRoommates)
    if (hasSubmitted) {
      setErrors(validateRoom({ roomName, roommates: nextRoommates }))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateRoom({ roomName, roommates })
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length || submittingRef.current) {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      onCreate({
        roomName: roomName.trim(),
        roommates: roommates.map(({ name, email }) => ({
          name: name.trim(),
          email: email.trim(),
        })),
      })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section
        className="room-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-room-title"
      >
        <div className="modal-heading">
          <div>
            <span className="auth-step">YOUR NEXT SHARED SPACE</span>
            <h2 id="create-room-title">Create a room</h2>
            <p>
              Add the room name and each roommate&apos;s contact details. Creating a room
              replaces the sample household and its in-memory expenses.
            </p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">
            ×
          </button>
        </div>

        <form className="room-form" onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span>Room name</span>
            <input
              type="text"
              name="roomName"
              placeholder="e.g. Maple House"
              value={roomName}
              onChange={(event) => updateRoomName(event.target.value)}
              aria-invalid={Boolean(errors.roomName)}
              aria-describedby={errors.roomName ? 'room-name-error' : undefined}
            />
            {errors.roomName && <span className="field-error" id="room-name-error" role="alert">{errors.roomName}</span>}
          </label>

          <div className="roommates-editor">
            <div className="roommates-editor-heading">
              <div>
                <strong>Roommates</strong>
                <span>Name and email are required for everyone.</span>
              </div>
              <button
                className="add-roommate-button"
                type="button"
                onClick={addRoommate}
              >
                ＋ Add person
              </button>
            </div>
            {errors.roommatesGeneral && <span className="field-error" role="alert">{errors.roommatesGeneral}</span>}

            {roommates.map((roommate, index) => (
              <div className="roommate-input-row" key={roommate.id}>
                <label className="field">
                  <span>Roommate {index + 1} name</span>
                  <input
                    type="text"
                    placeholder="e.g. Arun Shah"
                    value={roommate.name}
                    onChange={(event) => updateRoommate(roommate.id, 'name', event.target.value)}
                    aria-invalid={Boolean(errors.roommates?.[index]?.name)}
                    aria-describedby={errors.roommates?.[index]?.name ? `roommate-${index}-name-error` : undefined}
                  />
                  {errors.roommates?.[index]?.name && (
                    <span className="field-error" id={`roommate-${index}-name-error`} role="alert">
                      {errors.roommates[index].name}
                    </span>
                  )}
                </label>
                <label className="field">
                  <span>Email address</span>
                  <input
                    type="email"
                    placeholder="roommate@example.com"
                    value={roommate.email}
                    onChange={(event) => updateRoommate(roommate.id, 'email', event.target.value)}
                    aria-invalid={Boolean(errors.roommates?.[index]?.email)}
                    aria-describedby={errors.roommates?.[index]?.email ? `roommate-${index}-email-error` : undefined}
                  />
                  {errors.roommates?.[index]?.email && (
                    <span className="field-error" id={`roommate-${index}-email-error`} role="alert">
                      {errors.roommates[index].email}
                    </span>
                  )}
                </label>
                {roommates.length > 1 && (
                  <button
                    className="remove-roommate-button"
                    type="button"
                    onClick={() => removeRoommate(roommate.id)}
                    aria-label={`Remove roommate ${index + 1}`}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create room'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default CreateRoomModal
```

### File 7: client/src/components/ExpenseForm.jsx

```jsx
import { useRef, useState } from 'react'
import { validateExpense } from '../utils/validation.js'

function ExpenseForm({
  categories,
  editingExpenseId,
  formValues,
  members,
  onCancel,
  onChange,
  onSave,
}) {
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isEditing = Boolean(editingExpenseId)

  function handleChange(field, value) {
    const nextValues = { ...formValues, [field]: value }
    onChange(field, value)
    if (hasSubmitted) {
      setErrors(validateExpense(nextValues, categories, members))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateExpense(formValues, categories, members)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length || submittingRef.current) {
      return
    }

    function handleCancel() {
      setErrors({})
      setHasSubmitted(false)
      onCancel()
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      onSave({
        ...formValues,
        title: formValues.title.trim(),
      })
      setErrors({})
      setHasSubmitted(false)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function errorFor(field) {
    const errorId = `expense-${field}-error`
    return errors[field] ? (
      <span className="field-error" id={errorId} role="alert">{errors[field]}</span>
    ) : null
  }

  return (
    <section className="panel expense-form-panel" id="expense-form">
      <div className="form-panel-heading">
        <span className="form-heading-icon" aria-hidden="true">＋</span>
        <span>
          <h3>{isEditing ? 'Edit expense' : 'Add an expense'}</h3>
          <p>{isEditing ? 'Update the details below.' : 'Keep your shared costs up to date.'}</p>
        </span>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>What was it for?</span>
          <input
            type="text"
            name="title"
            placeholder="e.g. Weekly groceries"
            maxLength={70}
            value={formValues.title}
            onChange={(event) => handleChange('title', event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
          />
          {errorFor('title')}
        </label>

        <div className="form-field-row">
          <label className="field">
            <span>Category</span>
            <select
              name="category"
              value={formValues.category}
              onChange={(event) => handleChange('category', event.target.value)}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'expense-category-error' : undefined}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            {errorFor('category')}
          </label>
          <label className="field">
            <span>Amount (₹)</span>
            <input
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={formValues.amount}
              onChange={(event) => handleChange('amount', event.target.value)}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
            />
            {errorFor('amount')}
          </label>
        </div>

        <div className="form-field-row">
          <label className="field">
            <span>Paid by</span>
            <select
              name="paidBy"
              value={formValues.paidBy}
              onChange={(event) => handleChange('paidBy', event.target.value)}
              aria-invalid={Boolean(errors.paidBy)}
              aria-describedby={errors.paidBy ? 'expense-paidBy-error' : undefined}
            >
              <option value="">Select a roommate</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>{member.name}</option>
              ))}
            </select>
            {errorFor('paidBy')}
          </label>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              value={formValues.date}
              onChange={(event) => handleChange('date', event.target.value)}
              required
            />
          </label>
        </div>

        <div className="split-note">
          <span aria-hidden="true">✳</span>
          Split equally between {members.length} roommates
        </div>
        <div className="expense-form-actions">
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add expense'}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
          {isEditing && (
            <button className="cancel-button" type="button" onClick={handleCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

export default ExpenseForm
```

### File 8: client/src/components/ExpenseTable.jsx

```jsx
import { useState } from 'react'

function ExpenseTable({ categories, expenses, members, onDelete, onEdit }) {
  const [selectedCategory, setSelectedCategory] = useState('All categories')
  const [expandedExpenseId, setExpandedExpenseId] = useState(null)
  const filteredExpenses =
    selectedCategory === 'All categories'
      ? expenses
      : expenses.filter((expense) => expense.category === selectedCategory)

  function getMemberName(memberId) {
    return members.find((member) => member.id === memberId)?.name ?? 'Unknown'
  }

  return (
    <section className="panel history-panel">
      <div className="history-heading">
        <div>
          <h3>Recent activity</h3>
          <p>Your household&apos;s shared spending.</p>
        </div>
        <label className="visually-hidden" htmlFor="category-filter">
          Filter expenses by category
        </label>
        <select
          className="category-filter"
          id="category-filter"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option>All categories</option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="table-empty-state">
          <span aria-hidden="true">◌</span>
          <strong>No expenses here yet</strong>
          <p>Add an expense or choose a different category.</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="expense-table">
            <thead>
              <tr>
                <th scope="col">Expense</th>
                <th scope="col">Paid by</th>
                <th scope="col">Date</th>
                <th scope="col" className="amount-heading">Amount</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense) => (
                <ExpenseRows
                  key={expense.id}
                  categories={categories}
                  expense={expense}
                  expanded={expandedExpenseId === expense.id}
                  memberCount={members.length}
                  paidByName={getMemberName(expense.paidBy)}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  onToggleDetails={() =>
                    setExpandedExpenseId((current) => current === expense.id ? null : expense.id)
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="history-footer">
        <span>{filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'}</span>
        <span>Balances split equally</span>
      </div>
    </section>
  )
}

function ExpenseRows({
  categories,
  expense,
  expanded,
  memberCount,
  paidByName,
  onDelete,
  onEdit,
  onToggleDetails,
}) {
  return (
    <>
      <tr>
        <td>
          <span className={`category-mark category-${categorySlug(expense.category)}`}>
            {categoryInitial(expense.category)}
          </span>
          <span className="expense-title-cell">
            <strong>{expense.title}</strong>
            <small>{expense.category}</small>
          </span>
        </td>
        <td className="paid-by-cell">{paidByName}</td>
        <td className="date-cell">{formatDate(expense.date)}</td>
        <td className="amount-cell">{formatCurrency(expense.amount)}</td>
        <td>
          <div className="row-actions">
            <button
              type="button"
              aria-label={`${expanded ? 'Hide' : 'View'} details for ${expense.title}`}
              title={expanded ? 'Hide details' : 'View details'}
              onClick={onToggleDetails}
            >
              {expanded ? '⌃' : '⌄'}
            </button>
            <button
              type="button"
              aria-label={`Edit ${expense.title}`}
              title="Edit expense"
              onClick={() => onEdit(expense)}
            >
              ✎
            </button>
            <button
              type="button"
              aria-label={`Delete ${expense.title}`}
              title="Delete expense"
              onClick={() => onDelete(expense.id)}
            >
              ×
            </button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="expense-detail-row">
          <td colSpan={5}>
            <div>
              <span><strong>Category:</strong> {categories.includes(expense.category) ? expense.category : 'Other'}</span>
              <span><strong>Paid in full by:</strong> {paidByName}</span>
              <span><strong>Equal share:</strong> {formatCurrency(expense.amount / memberCount)} per roommate</span>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function categorySlug(category) {
  return category.toLowerCase().replace(/\s+/g, '-')
}

function categoryInitial(category) {
  return category === 'Wi-Fi' ? 'W' : category.charAt(0)
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default ExpenseTable
```

### File 9: client/src/components/RoomMembers.jsx

```jsx
function RoomMembers({ members }) {
  return (
    <div className="member-grid" id="room-members">
      {members.map((member) => {
        const isOwed = member.balance >= 0

        return (
          <article className="member-card" key={member.id}>
            <span className={`avatar avatar-${member.color}`}>
              {getInitials(member.name)}
            </span>
            <span className="member-info">
              <strong>{member.name}</strong>
              <small>{member.role}</small>
            </span>
            <span className="member-balance">
              <strong className={isOwed ? 'positive' : 'negative'}>
                {isOwed ? '+' : '−'}{formatCurrency(Math.abs(member.balance))}
              </strong>
              <small>{isOwed ? 'gets back' : 'owes'}</small>
            </span>
          </article>
        )
      })}
    </div>
  )
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export default RoomMembers
```

### File 10: client/src/components/Sidebar.jsx

```jsx
function Sidebar({ memberCount, onCreateRoom, onLogout, roomName, userName }) {
  return (
    <aside className="sidebar">
      <a className="sidebar-brand" href="#overview" aria-label="SmartRoom home">
        <span className="brand-symbol" aria-hidden="true">S</span>
        <span>smartroom</span>
      </a>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        <a className="side-link side-link-active" href="#overview">
          <span className="side-icon" aria-hidden="true">⌂</span> Overview
        </a>
        <a className="side-link" href="#room-members">
          <span className="side-icon" aria-hidden="true">♧</span> Roommates
          <span className="side-link-count">{memberCount}</span>
        </a>
        <a className="side-link" href="#expense-history">
          <span className="side-icon" aria-hidden="true">▤</span> Expenses
        </a>
        <button
          className="mobile-logout"
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          ↪
        </button>
      </nav>

      <div className="sidebar-label rooms-label">YOUR SPACE</div>
      <div className="room-switcher" aria-label={`Selected room: ${roomName}`}>
        <span className="room-switcher-icon" aria-hidden="true">⌂</span>
        <span><strong>{roomName}</strong><small>{memberCount} roommates</small></span>
      </div>
      <button className="sidebar-create-room" type="button" onClick={onCreateRoom}>
        ＋ Set up a room
      </button>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark" aria-hidden="true">?</span>
          <span><strong>Need a hand?</strong><small>Your room data stays on this device.</small></span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className="profile-row">
          <span className="avatar avatar-violet">{getInitials(userName)}</span>
          <span className="profile-copy"><strong>{userName}</strong><small>Room organizer</small></span>
          <button
            className="logout-button"
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            ↪
          </button>
        </div>
      </div>
    </aside>
  )
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

export default Sidebar
```

### File 11: client/src/index.css

```css
:root {
  font-family: Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #34384f;
  background: #f7f8fb;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-optical-sizing: auto;
  font-weight: 400;
}

* {
  box-sizing: border-box;
}

html {
  min-width: 320px;
  min-height: 100%;
  scroll-behavior: smooth;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

button,
input,
select {
  font: inherit;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: 3px solid rgb(129 120 231 / 35%);
  outline-offset: 2px;
}

::selection {
  background: #e5e1ff;
  color: #292d48;
}
```

### File 12: client/src/main.jsx

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

### File 13: client/src/utils/expenseSplit.js

```js
export function calculateMemberBalances(members, expenses) {
  const totalCents = expenses.reduce(
    (total, expense) => total + Math.round(expense.amount * 100),
    0,
  )
  const equalShareCents = Math.floor(totalCents / members.length)
  const extraShareCents = totalCents % members.length

  return members.map((member, index) => {
    const paidCents = expenses.reduce(
      (total, expense) =>
        expense.paidBy === member.id
          ? total + Math.round(expense.amount * 100)
          : total,
      0,
    )
    const shareCents = equalShareCents + (index < extraShareCents ? 1 : 0)

    return { ...member, balance: (paidCents - shareCents) / 100 }
  })
}
```

### File 14: client/src/utils/validation.js

```js
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim())
}

export function validateLogin(values) {
  const errors = {}
  const email = values.email.trim()

  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  }

  return errors
}

export function validateSignup(values) {
  const errors = {}

  if (!values.name.trim()) {
    errors.name = 'Full name is required.'
  }

  const email = values.email.trim()
  if (!email) {
    errors.email = 'Email address is required.'
  } else if (!isValidEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 8) {
    errors.password = 'Use at least 8 characters.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!values.roomName.trim()) {
    errors.roomName = 'Room name is required.'
  }

  return errors
}

export function validateExpense(values, categories, members) {
  const errors = {}

  if (!values.title.trim()) {
    errors.title = 'Expense title is required.'
  }

  if (!String(values.amount).trim()) {
    errors.amount = 'Amount is required.'
  } else if (!Number.isFinite(Number(values.amount)) || Number(values.amount) <= 0) {
    errors.amount = 'Enter an amount greater than ₹0.'
  }

  if (!values.category) {
    errors.category = 'Select an expense category.'
  } else if (!categories.includes(values.category)) {
    errors.category = 'Choose a category from the list.'
  }

  if (!values.paidBy) {
    errors.paidBy = 'Select who paid for this expense.'
  } else if (!members.some((member) => member.id === values.paidBy)) {
    errors.paidBy = 'Choose a current room member.'
  }

  return errors
}

export function validateRoom(values) {
  const errors = { roommates: [] }

  if (!values.roomName.trim()) {
    errors.roomName = 'Room name is required.'
  }

  if (values.roommates.length === 0) {
    errors.roommatesGeneral = 'Add at least one roommate to this room.'
    return errors
  }

  values.roommates.forEach((roommate, index) => {
    const roommateErrors = {}
    const name = roommate.name.trim()
    const email = roommate.email.trim()

    if (!name) {
      roommateErrors.name = 'Roommate name is required.'
    }

    if (!email) {
      roommateErrors.email = 'Email address is required.'
    } else if (!isValidEmail(email)) {
      roommateErrors.email = 'Enter a valid email address.'
    }

    errors.roommates[index] = roommateErrors
  })

  if (errors.roommates.every((roommateErrors) => Object.keys(roommateErrors).length === 0)) {
    delete errors.roommates
  }

  return errors
}
```

### File 15: client/src/utils/validation.test.js

```js
import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateMemberBalances } from './expenseSplit.js'
import {
  validateExpense,
  validateLogin,
  validateRoom,
  validateSignup,
} from './validation.js'

const members = [
  { id: 'arun', name: 'Arun' },
  { id: 'maya', name: 'Maya' },
  { id: 'noah', name: 'Noah' },
  { id: 'sofia', name: 'Sofia' },
]

test('login requires a valid email and a password', () => {
  assert.deepEqual(validateLogin({ email: '', password: '' }), {
    email: 'Email address is required.',
    password: 'Password is required.',
  })
  assert.equal(validateLogin({ email: 'not-an-email', password: 'x' }).email, 'Enter a valid email address.')
})

test('signup validates required fields, password length, and matching passwords', () => {
  const errors = validateSignup({
    name: '   ',
    email: 'person@example.com',
    password: 'short',
    confirmPassword: 'different',
    roomName: '  ',
  })

  assert.equal(errors.name, 'Full name is required.')
  assert.equal(errors.password, 'Use at least 8 characters.')
  assert.equal(errors.confirmPassword, 'Passwords do not match.')
  assert.equal(errors.roomName, 'Room name is required.')
})

test('expenses require a title, positive amount, category, and room member', () => {
  const errors = validateExpense(
    { title: '  ', amount: '0', category: '', paidBy: '' },
    ['Rent', 'Groceries'],
    members,
  )

  assert.equal(errors.title, 'Expense title is required.')
  assert.equal(errors.amount, 'Enter an amount greater than ₹0.')
  assert.equal(errors.category, 'Select an expense category.')
  assert.equal(errors.paidBy, 'Select who paid for this expense.')
})

test('room creation validates its name and roommate contact details', () => {
  const errors = validateRoom({
    roomName: 'Flat',
    roommates: [{ name: 'Jordan', email: 'invalid' }],
  })

  assert.equal(errors.roommates[0].email, 'Enter a valid email address.')
  assert.equal(validateRoom({ roomName: '', roommates: [] }).roomName, 'Room name is required.')
})

test('valid form values pass without validation errors', () => {
  assert.deepEqual(validateLogin({ email: 'arun@example.com', password: 'pass' }), {})
  assert.deepEqual(validateSignup({
    name: 'Arun Shah',
    email: 'arun@example.com',
    password: 'securepass',
    confirmPassword: 'securepass',
    roomName: 'Maple House',
  }), {})
  assert.deepEqual(validateExpense({
    title: 'Water bill',
    amount: '850.50',
    category: 'Other',
    paidBy: 'arun',
  }, ['Rent', 'Other'], members), {})
  assert.deepEqual(validateRoom({
    roomName: 'Maple House',
    roommates: [{ name: 'Maya Patel', email: 'maya@example.com' }],
  }), {})
})

test('payer keeps their own share out of what others owe', () => {
  const balances = calculateMemberBalances(members, [
    { amount: 4000, paidBy: 'arun' },
  ])

  assert.deepEqual(balances.map(({ balance }) => balance), [3000, -1000, -1000, -1000])
})
```

## Output
Invalid values produce field-level messages in the browser. Valid demo form submissions update the in-memory interface. The package also provides utility tests for validation and balance calculations; this README does not claim a test execution result or include an execution screenshot.

## Result
Client-side form validation and error feedback were implemented for the demonstration authentication, room, and expense forms, with automated tests for utility functions.

## Date of Submission
20/12/2026
