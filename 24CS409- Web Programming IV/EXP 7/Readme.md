# EXPERIMENT 07

## Title
Real-Time Web Application using WebSockets

## Aim
To extend SmartRoom with authenticated, room-scoped real-time updates for expenses, repayments, room membership, online presence, notifications, and activity.

## Algorithm
1. Load environment settings, connect to MongoDB, and start Express with Socket.IO.
2. Authenticate HTTP and socket clients using JWT.
3. Verify MongoDB room membership before allowing a socket to join a room channel.
4. Save expense, payment, membership, and activity changes through the REST API.
5. Broadcast the corresponding event to the authorized room only after the database operation succeeds.
6. Update the affected client view, presence indicators, notifications, and activity feed.
7. Remove socket event listeners and update presence when a client leaves or disconnects.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, React, Vite, Socket.IO, socket.io-client, JWT, bcryptjs, Axios, and a web browser.

## Program

### File 1: client/.env.example

```dotenv
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### File 2: client/index.html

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

### File 3: client/package.json

```json
{
  "name": "smartroom-exp6-client",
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
    "axios": "^1.13.2",
    "react": "^19.3.1",
    "react-dom": "^19.3.1",
    "socket.io-client": "^4.8.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.3.1",
    "vite": "^8.4.3"
  }
}
```

### File 4: client/src/App.css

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

.form-error-banner {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid #f0d7d4;
  border-radius: 8px;
  background: #fff8f7;
  color: #a64e49;
  font-size: 0.7rem;
  line-height: 1.45;
}

.subtle-button {
  padding: 0;
  border: 0;
  background: transparent;
  color: #7770c5;
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 630;
}

.room-switcher-select {
  cursor: pointer;
}

.room-select-copy {
  display: grid;
  min-width: 0;
  flex: 1;
  gap: 3px;
}

.room-select-copy select {
  width: 100%;
  overflow: hidden;
  padding: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: #41455b;
  cursor: pointer;
  font-size: 0.65rem;
  font-weight: 650;
  text-overflow: ellipsis;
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

.loading-state,
.member-empty-state {
  padding: 28px;
  color: #85899c;
  font-size: 0.78rem;
  text-align: center;
}

.no-room-state {
  display: grid;
  min-height: 350px;
  justify-items: center;
  align-content: center;
  gap: 13px;
  padding: 32px;
  border: 1px solid #edecf2;
  border-radius: 14px;
  background: #fff;
  text-align: center;
}

.no-room-state h2 {
  margin: 0;
  color: #34384f;
  font-size: 1.2rem;
}

.no-room-state p {
  max-width: 360px;
  margin: 0 0 5px;
  color: #9093a3;
  font-size: 0.78rem;
  line-height: 1.6;
}

.no-room-state .primary-button {
  flex: 0 0 auto;
  gap: 12px;
  padding: 0 15px;
}

.custom-shares {
  display: grid;
  gap: 10px;
  padding: 11px;
  border: 1px solid #eeedf4;
  border-radius: 8px;
  background: #fcfcff;
}

.custom-shares > strong {
  color: #62667b;
  font-size: 0.67rem;
}

.custom-shares-list {
  display: grid;
  gap: 9px;
}

.custom-shares .field input {
  height: 34px;
}

.custom-shares .split-note {
  padding: 0;
  background: transparent;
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

.member-presence {
  display: grid;
  justify-items: start;
  gap: 5px;
}

.online-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #a0a3b0;
  font-size: 0.58rem;
  font-weight: 570;
}

.online-status i,
.activity-live i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #b7bbc7;
}

.online-status.is-online {
  color: #498e70;
}

.online-status.is-online i,
.activity-live i {
  background: #65bd91;
  box-shadow: 0 0 0 3px rgb(101 189 145 / 12%);
}

.payment-status-cell {
  color: #838798 !important;
  font-size: 0.6rem !important;
}

.paid-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 7px;
  border-radius: 999px;
  background: #eaf7f0;
  color: #498e70;
  font-size: 0.58rem;
  font-weight: 680;
}

.mark-paid-button {
  padding: 5px 7px;
  border: 1px solid #e4e0fa;
  border-radius: 6px;
  background: #faf9ff;
  color: #6b61c9;
  cursor: pointer;
  font-size: 0.57rem;
  font-weight: 650;
  white-space: nowrap;
}

.mark-paid-button:hover {
  border-color: #cfcaf2;
  background: #f2f0ff;
}

.activity-section {
  margin-top: 24px;
}

.activity-panel {
  overflow: hidden;
}

.activity-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 17px 18px 14px;
  border-bottom: 1px solid #f0f0f4;
}

.activity-heading h3 {
  margin: 0;
  color: #41455b;
  font-size: 0.8rem;
  font-weight: 690;
}

.activity-heading p {
  margin: 4px 0 0;
  color: #9b9eac;
  font-size: 0.64rem;
}

.activity-live {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border-radius: 999px;
  background: #eef8f3;
  color: #4b9675;
  font-size: 0.61rem;
  font-weight: 680;
}

.activity-live i {
  width: 6px;
  height: 6px;
}

.activity-list {
  display: grid;
  max-height: 340px;
  overflow-y: auto;
  margin: 0;
  padding: 0 18px;
  list-style: none;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 13px 0;
  border-bottom: 1px solid #f3f3f6;
}

.activity-item:last-child {
  border-bottom: 0;
}

.activity-icon {
  display: grid;
  width: 28px;
  height: 28px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 8px;
  background: #f1efff;
  color: #7168d5;
  font-size: 0.8rem;
  font-weight: 720;
}

.activity-payment {
  background: #eaf7f1;
  color: #498e70;
}

.activity-member,
.activity-room {
  background: #fff1e9;
  color: #c67f5c;
}

.activity-expense {
  background: #f1efff;
  color: #7168d5;
}

.activity-copy {
  display: grid;
  min-width: 0;
  gap: 5px;
}

.activity-copy p {
  margin: 0;
  color: #64687d;
  font-size: 0.68rem;
  line-height: 1.5;
}

.activity-copy time {
  color: #a0a3b0;
  font-size: 0.59rem;
}

.activity-empty {
  display: grid;
  min-height: 145px;
  align-content: center;
  justify-items: center;
  gap: 6px;
  color: #85899b;
  text-align: center;
}

.activity-empty > span {
  color: #8b81df;
  font-size: 1.3rem;
}

.activity-empty strong {
  color: #575b70;
  font-size: 0.72rem;
}

.activity-empty p {
  margin: 0;
  font-size: 0.63rem;
}

.expense-table th:nth-child(5),
.expense-table td:nth-child(5) {
  min-width: 115px;
}

.expense-table th:nth-child(6),
.expense-table td:nth-child(6) {
  min-width: 88px;
}

@media (max-width: 1180px) {
  .expense-table th:nth-child(5),
  .expense-table td:nth-child(5) {
    width: 22%;
  }

  .expense-table th:nth-child(6),
  .expense-table td:nth-child(6) {
    width: 13%;
  }
}

@media (max-width: 680px) {
  .activity-heading {
    padding: 14px 13px 12px;
  }

  .activity-list {
    padding: 0 13px;
  }

  .expense-table th:nth-child(5),
  .expense-table td:nth-child(5) {
    display: none;
  }
}
```

### File 5: client/src/App.jsx

```jsx
import { useCallback, useEffect, useState } from 'react'
import ActivityFeed from './components/ActivityFeed.jsx'
import AuthScreen from './components/AuthScreen.jsx'
import CreateRoomModal from './components/CreateRoomModal.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import Notification from './components/Notification.jsx'
import RoomMembers from './components/RoomMembers.jsx'
import Sidebar from './components/Sidebar.jsx'
import { SocketProvider } from './context/SocketContext.jsx'
import { useSocket, useSocketContext } from './hooks/useSocket.js'
import {
  addRoomMembers,
  createExpense,
  createRoom,
  deleteExpense,
  getProfile,
  getRoom,
  getRoomActivities,
  getRoomBalances,
  getRoomExpenses,
  getRooms,
  loginUser,
  markExpensePaid,
  registerUser,
  updateExpense,
} from './services/api.js'
import './App.css'

const categories = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other']
const palette = ['violet', 'blue', 'peach', 'green']

function getId(value) {
  return typeof value === 'string' ? value : value?.id ?? value?._id ?? ''
}

function normalizeRoom(room) {
  return {
    ...room,
    id: getId(room),
    createdById: getId(room.createdBy),
    members: (room.members ?? []).map((member, index) => ({
      id: getId(member),
      name: member.name,
      email: member.email,
      color: palette[index % palette.length],
    })),
  }
}

function normalizeExpense(expense) {
  return {
    ...expense,
    id: getId(expense),
    paidBy: getId(expense.paidBy),
    shares: (expense.shares ?? []).map((share) => ({
      member: getId(share.member),
      amount: share.amount,
      paid: Boolean(share.paid),
      paidAt: share.paidAt,
    })),
    date: expense.date,
  }
}

function toDateInput(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return getTodayDate()
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function createEmptyExpense(memberId = '') {
  return {
    title: '',
    category: '',
    amount: '',
    paidBy: memberId,
    date: getTodayDate(),
    splitType: 'equal',
    shares: {},
  }
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('smartroom_token'))
  return (
    <SocketProvider token={token}>
      <SmartRoomApp token={token} setToken={setToken} />
    </SocketProvider>
  )
}

function SmartRoomApp({ token, setToken }) {
  const socket = useSocketContext()
  const [user, setUser] = useState(null)
  const [rooms, setRooms] = useState([])
  const [selectedRoomId, setSelectedRoomId] = useState('')
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [activities, setActivities] = useState([])
  const [onlineUserIds, setOnlineUserIds] = useState([])
  const [memberBalances, setMemberBalances] = useState([])
  const [totalExpenses, setTotalExpenses] = useState(0)
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [formValues, setFormValues] = useState(createEmptyExpense)
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false)
  const [roomModalMode, setRoomModalMode] = useState('create')
  const [notice, setNotice] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null
  const selectedRoomName = selectedRoom?.roomName ?? ''
  const personalBalance = memberBalances.find((member) => member.id === user?.id)?.balance ?? 0

  useEffect(() => {
    if (!notice) return undefined
    const timeoutId = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timeoutId)
  }, [notice])

  useEffect(() => {
    if (!socket) return undefined
    const handleConnect = () => setNotice({ type: 'success', message: 'Live room updates connected.' })
    const handleDisconnect = () => setNotice({ type: 'error', message: 'Live updates disconnected. Reconnecting…' })
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
    }
  }, [socket])

  useSocket('room:online', (payload) => {
    if (payload.roomId === selectedRoomId) setOnlineUserIds(payload.userIds)
  })

  useSocket('user:presence', (payload) => {
    if (payload.roomId !== selectedRoomId) return
    setOnlineUserIds((current) => payload.online
      ? current.includes(payload.userId) ? current : [...current, payload.userId]
      : current.filter((id) => id !== payload.userId))
  })

  useSocket('activity:new', (activity) => {
    if (activity.roomId !== selectedRoomId) return
    setActivities((current) => [
      activity,
      ...current.filter((item) => item.id !== activity.id),
    ].slice(0, 40))
    if (activity.actor.id !== user?.id) {
      setNotice({ type: 'success', message: activity.message })
    }
  })

  useSocket('expense:created', handleRoomChangeEvent)
  useSocket('expense:updated', handleRoomChangeEvent)
  useSocket('expense:deleted', handleRoomChangeEvent)
  useSocket('payment:updated', handleRoomChangeEvent)
  useSocket('room:members-updated', handleRoomChangeEvent)
  useSocket('member:joined', handleRoomChangeEvent)

  useSocket('room:invitation', (payload) => {
    setReloadKey((value) => value + 1)
    setNotice({ type: 'success', message: `You’ve been added to ${payload.roomName}.` })
  })

  useSocket('connect_error', (error) => {
    setNotice({ type: 'error', message: error.message || 'Could not connect to live updates.' })
  })

  function handleRoomChangeEvent(payload) {
    if (payload.roomId === selectedRoomId) setReloadKey((value) => value + 1)
  }

  const handleUnauthorized = useCallback((error) => {
    if (error.status === 401) {
      sessionStorage.removeItem('smartroom_token')
      setToken(null)
      setUser(null)
      setRooms([])
      setSelectedRoomId('')
      setNotice({ type: 'error', message: 'Your session expired. Please sign in again.' })
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!token) {
      setUser(null)
      setRooms([])
      setSelectedRoomId('')
      setMembers([])
      setExpenses([])
      setActivities([])
      setOnlineUserIds([])
      setMemberBalances([])
      setTotalExpenses(0)
      setIsLoading(false)
      return () => { active = false }
    }

    async function loadAccount() {
      setIsLoading(true)
      try {
        const [profile, accountRooms] = await Promise.all([getProfile(), getRooms()])
        if (!active) return
        const normalizedRooms = accountRooms.map(normalizeRoom)
        setUser(profile)
        setRooms(normalizedRooms)
        setSelectedRoomId((current) =>
          normalizedRooms.some((room) => room.id === current)
            ? current
            : normalizedRooms[0]?.id ?? '',
        )
      } catch (error) {
        if (!active) return
        handleUnauthorized(error)
        setNotice({ type: 'error', message: error.message })
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadAccount()
    return () => { active = false }
  }, [token, reloadKey, handleUnauthorized])

  useEffect(() => {
    let active = true
    if (!token || !selectedRoomId) {
      setMembers([])
      setExpenses([])
      setActivities([])
      setOnlineUserIds([])
      setMemberBalances([])
      setTotalExpenses(0)
      return () => { active = false }
    }

    async function loadRoomData() {
      setIsLoading(true)
      try {
        const [roomResult, roomExpenses, balanceResult, roomActivities] = await Promise.all([
          getRoom(selectedRoomId),
          getRoomExpenses(selectedRoomId),
          getRoomBalances(selectedRoomId),
          getRoomActivities(selectedRoomId),
        ])
        if (!active) return

        const room = normalizeRoom(roomResult)
        setRooms((current) => current.map((item) => item.id === room.id ? room : item))
        const roomMembers = room.members.map((member) => ({
          ...member,
          role: member.id === room.createdById ? 'Room organizer' : 'Roommate',
        }))
        const balanceMap = new Map(balanceResult.balances.map((balance) => [
          balance.memberId,
          balance.balance,
        ]))
        setMembers(roomMembers)
        setExpenses(roomExpenses.map(normalizeExpense))
        setActivities(roomActivities)
        setMemberBalances(roomMembers.map((member) => ({
          ...member,
          balance: balanceMap.get(member.id) ?? 0,
        })))
        setTotalExpenses(balanceResult.total)
        setFormValues((current) => ({
          ...current,
          paidBy: roomMembers.some((member) => member.id === current.paidBy)
            ? current.paidBy
            : roomMembers[0]?.id ?? '',
        }))
        setRooms((current) => current.some((item) => item.id === room.id)
          ? current.map((item) => item.id === room.id ? room : item)
          : [...current, room])
      } catch (error) {
        if (!active) return
        handleUnauthorized(error)
        setNotice({ type: 'error', message: error.message })
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadRoomData()
    return () => { active = false }
  }, [token, selectedRoomId, reloadKey, handleUnauthorized])

  useEffect(() => {
    if (!socket || !selectedRoomId) return undefined
    const roomId = selectedRoomId
    setOnlineUserIds([])

    function joinSelectedRoom() {
      socket.emit('room:join', { roomId }, (response) => {
        if (!response?.ok) {
          setNotice({ type: 'error', message: response?.message ?? 'Could not join this room for live updates.' })
        }
      })
    }

    socket.on('connect', joinSelectedRoom)
    if (socket.connected) joinSelectedRoom()

    return () => {
      socket.off('connect', joinSelectedRoom)
      if (socket.connected) socket.emit('room:leave', { roomId })
    }
  }, [socket, selectedRoomId])

  async function handleAuthenticate(account) {
    let result
    if (account.mode === 'signup') {
      result = await registerUser({
        name: account.name,
        email: account.email,
        password: account.password,
      })
      sessionStorage.setItem('smartroom_token', result.token)
      try {
        await createRoom({ roomName: account.roomName, members: [] })
      } catch (error) {
        sessionStorage.removeItem('smartroom_token')
        throw error
      }
    } else {
      result = await loginUser({ email: account.email, password: account.password })
      sessionStorage.setItem('smartroom_token', result.token)
    }

    setUser(result.user)
    setToken(result.token)
    setNotice({ type: 'success', message: `Welcome to SmartRoom, ${result.user.name.split(' ')[0]}!` })
  }

  function resetExpenseForm(memberId = members[0]?.id ?? '') {
    setEditingExpenseId(null)
    setFormValues(createEmptyExpense(memberId))
  }

  async function handleSaveExpense(details) {
    const payload = {
      title: details.title.trim(),
      amount: Number(details.amount),
      category: details.category,
      paidBy: details.paidBy,
      roomId: selectedRoomId,
      splitType: details.splitType,
      shares: details.shares,
      date: details.date,
    }
    try {
      if (editingExpenseId) {
        await updateExpense(editingExpenseId, payload)
        setNotice({ type: 'success', message: 'Expense updated; room balances recalculated.' })
      } else {
        await createExpense(payload)
        setNotice({ type: 'success', message: 'Expense added; room balances recalculated.' })
      }
      resetExpenseForm()
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      throw error
    }
  }

  function handleEditExpense(expense) {
    setEditingExpenseId(expense.id)
    setFormValues({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
      date: toDateInput(expense.date),
      splitType: expense.splitType ?? 'equal',
      shares: Object.fromEntries(expense.shares.map((share) => [
        share.member,
        String(share.amount),
      ])),
    })
    document.getElementById('expense-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  async function handleDeleteExpense(expenseId) {
    try {
      await deleteExpense(expenseId)
      if (editingExpenseId === expenseId) resetExpenseForm()
      setNotice({ type: 'success', message: 'Expense deleted; room balances recalculated.' })
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      setNotice({ type: 'error', message: error.message })
    }
  }

  async function handleMarkPaid(expenseId) {
    try {
      await markExpensePaid(expenseId)
      setNotice({ type: 'success', message: 'Your share is marked as paid.' })
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      setNotice({ type: 'error', message: error.message })
    }
  }

  function handleFormChange(field, value) {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  function openRoomModal(mode) {
    setRoomModalMode(mode)
    setIsRoomModalOpen(true)
  }

  async function handleCreateRoom(room) {
    try {
      const created = await createRoom({
        roomName: room.roomName,
        members: room.members.map(({ email }) => ({ email })),
      })
      const normalized = normalizeRoom(created)
      setRooms((current) => [normalized, ...current.filter((item) => item.id !== normalized.id)])
      setSelectedRoomId(normalized.id)
      setIsRoomModalOpen(false)
      setNotice({ type: 'success', message: `${normalized.roomName} is ready.` })
    } catch (error) {
      handleUnauthorized(error)
      throw error
    }
  }

  async function handleAddMembers(data) {
    if (!selectedRoomId) return
    try {
      const updatedRoom = await addRoomMembers(
        selectedRoomId,
        data.members.map(({ email }) => ({ email })),
      )
      const normalized = normalizeRoom(updatedRoom)
      setRooms((current) => current.map((room) => room.id === normalized.id ? normalized : room))
      setIsRoomModalOpen(false)
      setNotice({ type: 'success', message: 'Roommates added to your room.' })
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      throw error
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('smartroom_token')
    setToken(null)
    setNotice(null)
    setIsRoomModalOpen(false)
    setEditingExpenseId(null)
  }

  if (!token) return <AuthScreen onAuthenticate={handleAuthenticate} />

  const personalBalanceText = personalBalance >= 0 ? 'You are owed' : 'You owe the household'
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date())

  return (
    <div className="app-shell">
      <Sidebar
        memberCount={members.length}
        onAddMembers={() => openRoomModal('members')}
        onCreateRoom={() => openRoomModal('create')}
        onLogout={handleLogout}
        onSelectRoom={setSelectedRoomId}
        roomId={selectedRoomId}
        roomName={selectedRoomName}
        rooms={rooms}
        userName={user?.name ?? ''}
      />

      <main className="workspace">
        <header className="workspace-header" id="overview">
          <div>
            <p className="eyebrow">YOUR HOME / {monthLabel.toUpperCase()}</p>
            <h1>Good morning, {user?.name?.split(' ')[0] ?? 'there'} <span aria-hidden="true">✦</span></h1>
            <p className="page-description">
              {selectedRoomName
                ? `Here’s what’s happening with ${selectedRoomName}.`
                : 'Create your first room to start sharing expenses.'}
            </p>
          </div>
          {selectedRoomId && (
            <button className="invite-button" type="button" onClick={() => openRoomModal('members')}>
              <span aria-hidden="true">＋</span> Add roommates
            </button>
          )}
        </header>

        {isLoading && !selectedRoomId ? (
          <div className="loading-state" role="status">Loading your SmartRoom account…</div>
        ) : !selectedRoomId ? (
          <section className="no-room-state">
            <span className="form-heading-icon" aria-hidden="true">⌂</span>
            <h2>No rooms yet</h2>
            <p>Create a room to invite your roommates and start tracking shared costs.</p>
            <button className="primary-button" type="button" onClick={() => openRoomModal('create')}>
              Create your first room <span aria-hidden="true">→</span>
            </button>
          </section>
        ) : (
          <>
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
                  <span className="summary-caption">{personalBalanceText}</span>
                </span>
              </article>
              <article className="summary-card summary-card-members">
                <span className="summary-icon icon-peach" aria-hidden="true">♧</span>
                <span className="summary-copy">
                  <span className="summary-label">Roommates</span>
                  <strong>{members.length} {members.length === 1 ? 'member' : 'members'}</strong>
                  <span className="summary-caption">Sharing this space</span>
                </span>
                <div className="mini-avatars" aria-hidden="true">
                  {members.slice(0, 5).map((member) => (
                    <span className={`avatar avatar-${member.color}`} key={member.id}>{getInitials(member.name)}</span>
                  ))}
                </div>
              </article>
            </section>

            <section className="members-section" aria-labelledby="members-title">
              <div className="section-heading">
                <div>
                  <h2 id="members-title">Your roommates</h2>
                  <p>Everyone&apos;s share, calculated from room expenses.</p>
                </div>
                <button className="subtle-button" type="button" onClick={() => openRoomModal('members')}>
                  Add roommates <span aria-hidden="true">＋</span>
                </button>
              </div>
              <RoomMembers members={memberBalances} onlineUserIds={onlineUserIds} />
            </section>

            <section className="expenses-section" id="expense-history">
              <div className="section-heading">
                <div>
                  <h2>Expenses</h2>
                  <p>Track what the household spends together.</p>
                </div>
                <span className="period-pill"><span aria-hidden="true">◷</span> {monthLabel}</span>
              </div>
              <div className="expense-layout">
                <ExpenseForm
                  categories={categories}
                  editingExpenseId={editingExpenseId}
                  formValues={formValues}
                  members={members}
                  onCancel={() => resetExpenseForm()}
                  onChange={handleFormChange}
                  onSave={handleSaveExpense}
                />
                <ExpenseTable
                  categories={categories}
                  expenses={expenses}
                  members={members}
                  onDelete={handleDeleteExpense}
                  onEdit={handleEditExpense}
                  onMarkPaid={handleMarkPaid}
                  userId={user?.id}
                />
              </div>
            </section>
            <section className="activity-section" aria-label="Recent room activity">
              <ActivityFeed activities={activities} />
            </section>
          </>
        )}

        <footer className="workspace-footer">
          Connected to your SmartRoom account. Your data is stored in MongoDB.
        </footer>
      </main>

      <Notification notification={notice} onDismiss={() => setNotice(null)} />

      {isRoomModalOpen && (
        <CreateRoomModal
          mode={roomModalMode}
          roomName={selectedRoomName}
          onClose={() => setIsRoomModalOpen(false)}
          onCreate={roomModalMode === 'members' ? handleAddMembers : handleCreateRoom}
        />
      )}
    </div>
  )
}

function getInitials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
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
  return new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default App
```

### File 6: client/src/components/ActivityFeed.jsx

```jsx
function ActivityFeed({ activities }) {
  return (
    <section className="panel activity-panel" aria-labelledby="activity-title">
      <div className="activity-heading">
        <div>
          <h3 id="activity-title">Room activity</h3>
          <p>Latest updates from your roommates.</p>
        </div>
        <span className="activity-live"><i /> Live</span>
      </div>
      {activities.length === 0 ? (
        <div className="activity-empty">
          <span aria-hidden="true">◷</span>
          <strong>No activity yet</strong>
          <p>New expenses and payments will appear here.</p>
        </div>
      ) : (
        <ol className="activity-list">
          {activities.map((activity) => (
            <li className="activity-item" key={activity.id}>
              <span className={`activity-icon activity-${activity.type.split('.')[0]}`} aria-hidden="true">
                {activityIcon(activity.type)}
              </span>
              <div className="activity-copy">
                <p>{activity.message}</p>
                <time dateTime={activity.createdAt}>{formatRelativeTime(activity.createdAt)}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function activityIcon(type) {
  if (type === 'payment.completed') return '✓'
  if (type === 'member.joined') return '♧'
  if (type === 'expense.deleted') return '−'
  if (type === 'expense.updated') return '✎'
  return '＋'
}

function formatRelativeTime(value) {
  const timestamp = new Date(value).getTime()
  if (!Number.isFinite(timestamp)) return ''
  const seconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default ActivityFeed
```

### File 7: client/src/components/AuthScreen.jsx

```jsx
import { useRef, useState } from 'react'
import { validateLogin, validateSignup } from '../utils/validation.js'

const initialValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  roomName: '',
}

function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isSignup = mode === 'signup'

  function changeMode(nextMode) {
    setMode(nextMode)
    setValues(initialValues)
    setErrors({})
    setFormError('')
    setHasSubmitted(false)
  }

  function handleChange(event) {
    const nextValues = { ...values, [event.target.name]: event.target.value }
    setValues(nextValues)
    setFormError('')
    if (hasSubmitted) setErrors(isSignup ? validateSignup(nextValues) : validateLogin(nextValues))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = isSignup ? validateSignup(values) : validateLogin(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length || submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await onAuthenticate({
        mode,
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        roomName: values.roomName.trim(),
      })
    } catch (error) {
      setFormError(error.message)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function renderError(field, id) {
    return errors[field]
      ? <span className="field-error" id={id} role="alert">{errors[field]}</span>
      : null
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
          <div className="story-preview" aria-label="SmartRoom expense sharing">
            <div className="preview-heading">
              <span className="preview-room-icon" aria-hidden="true">⌂</span>
              <span><strong>Your shared home</strong><small>Expenses, all in balance</small></span>
              <span className="preview-live"><i /> Connected</span>
            </div>
            <div className="preview-total">
              <span>Everyone on the same page</span>
              <strong>Fair, every time.</strong>
            </div>
            <div className="preview-members">
              <span className="avatar avatar-violet">SR</span>
              <span className="avatar avatar-blue">SR</span>
              <span className="avatar avatar-peach">SR</span>
              <span className="avatar avatar-green">SR</span>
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
                ? 'Create your account and your first room.'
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
                {renderError('name', 'auth-name-error')}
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
              {renderError('email', 'auth-email-error')}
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
              {renderError('password', 'auth-password-error')}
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
                  {renderError('confirmPassword', 'auth-confirm-error')}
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
                  {renderError('roomName', 'auth-room-error')}
                </label>
              </>
            )}
            {!isSignup && (
              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" name="remember" />
                  <span>Keep me signed in for this session</span>
                </label>
              </div>
            )}
            {formError && <p className="form-error-banner" role="alert">{formError}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Connecting…' : isSignup ? 'Create account' : 'Sign in'}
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
            <span aria-hidden="true">✳</span> Your account, rooms, and expenses are saved
            securely in your SmartRoom database.
          </p>
        </div>
        <div className="auth-bottom-note">
          <span>© 2026 SmartRoom</span>
          <span>Private <b>·</b> Secure</span>
        </div>
      </section>
    </main>
  )
}

export default AuthScreen
```

### File 8: client/src/components/CreateRoomModal.jsx

```jsx
import { useRef, useState } from 'react'
import { validateRoom } from '../utils/validation.js'

function newRoommate() {
  return { id: crypto.randomUUID(), name: '', email: '' }
}

function CreateRoomModal({ mode = 'create', roomName: existingRoomName = '', onClose, onCreate }) {
  const isAddingMembers = mode === 'members'
  const [roomName, setRoomName] = useState(existingRoomName)
  const [roommates, setRoommates] = useState([newRoommate()])
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)

  function updateRoomName(value) {
    setRoomName(value)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateRoom({ roomName: value, roommates }))
  }

  function updateRoommate(id, field, value) {
    const next = roommates.map((roommate) =>
      roommate.id === id ? { ...roommate, [field]: value } : roommate,
    )
    setRoommates(next)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateRoom({ roomName, roommates: next }))
  }

  function updateRoommates(next) {
    setRoommates(next)
    if (hasSubmitted) setErrors(validateRoom({ roomName, roommates: next }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateRoom({ roomName, roommates })
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length || submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await onCreate({
        roomName: roomName.trim(),
        members: roommates.map(({ name, email }) => ({
          name: name.trim(),
          email: email.trim(),
        })),
      })
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="room-modal" role="dialog" aria-modal="true" aria-labelledby="create-room-title">
        <div className="modal-heading">
          <div>
            <span className="auth-step">{isAddingMembers ? 'GROW YOUR HOUSEHOLD' : 'YOUR NEXT SHARED SPACE'}</span>
            <h2 id="create-room-title">{isAddingMembers ? 'Add roommates' : 'Create a room'}</h2>
            <p>
              {isAddingMembers
                ? `Add existing SmartRoom members to ${existingRoomName}.`
                : 'Roommates must already have a SmartRoom account to join.'}
            </p>
          </div>
          <button className="modal-close" type="button" onClick={onClose} aria-label="Close dialog">×</button>
        </div>

        <form className="room-form" onSubmit={handleSubmit} noValidate>
          {!isAddingMembers && (
            <label className="field">
              <span>Room name</span>
              <input
                type="text"
                name="roomName"
                placeholder="e.g. Maple House"
                value={roomName}
                onChange={(event) => updateRoomName(event.target.value)}
                aria-invalid={Boolean(errors.roomName)}
              />
              {errors.roomName && <span className="field-error" role="alert">{errors.roomName}</span>}
            </label>
          )}

          <div className="roommates-editor">
            <div className="roommates-editor-heading">
              <div>
                <strong>Roommates</strong>
                <span>Use their account email. Name and email are required.</span>
              </div>
              <button
                className="add-roommate-button"
                type="button"
                onClick={() => updateRoommates([...roommates, newRoommate()])}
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
                  />
                  {errors.roommates?.[index]?.name && <span className="field-error" role="alert">{errors.roommates[index].name}</span>}
                </label>
                <label className="field">
                  <span>Email address</span>
                  <input
                    type="email"
                    placeholder="roommate@example.com"
                    value={roommate.email}
                    onChange={(event) => updateRoommate(roommate.id, 'email', event.target.value)}
                    aria-invalid={Boolean(errors.roommates?.[index]?.email)}
                  />
                  {errors.roommates?.[index]?.email && <span className="field-error" role="alert">{errors.roommates[index].email}</span>}
                </label>
                {roommates.length > 1 && (
                  <button
                    className="remove-roommate-button"
                    type="button"
                    onClick={() => updateRoommates(roommates.filter((item) => item.id !== roommate.id))}
                    aria-label={`Remove roommate ${index + 1}`}
                  >×</button>
                )}
              </div>
            ))}
          </div>

          {submitError && <p className="form-error-banner" role="alert">{submitError}</p>}
          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isAddingMembers ? 'Add roommates' : 'Create room'}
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

### File 9: client/src/components/ExpenseForm.jsx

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
  const [submitError, setSubmitError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isEditing = Boolean(editingExpenseId)

  function change(field, value) {
    const next = { ...formValues, [field]: value }
    onChange(field, value)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateExpense(next, categories, members))
  }

  function changeShare(memberId, value) {
    const shares = { ...formValues.shares, [memberId]: value }
    const next = { ...formValues, shares }
    onChange('shares', shares)
    setSubmitError('')
    if (hasSubmitted) setErrors(validateExpense(next, categories, members))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = validateExpense(formValues, categories, members)
    setErrors(nextErrors)
    setSubmitError('')
    if (Object.keys(nextErrors).length || submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await onSave({
        ...formValues,
        title: formValues.title.trim(),
        amount: Number(formValues.amount),
        shares: formValues.splitType === 'unequal'
          ? members.map((member) => ({
            memberId: member.id,
            amount: Number(formValues.shares[member.id]),
          }))
          : [],
      })
      setErrors({})
      setHasSubmitted(false)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function fieldError(field) {
    const id = `expense-${field}-error`
    return errors[field] ? <span className="field-error" id={id} role="alert">{errors[field]}</span> : null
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
            maxLength={120}
            value={formValues.title}
            onChange={(event) => change('title', event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
          />
          {fieldError('title')}
        </label>

        <div className="form-field-row">
          <label className="field">
            <span>Category</span>
            <select
              name="category"
              value={formValues.category}
              onChange={(event) => change('category', event.target.value)}
              aria-invalid={Boolean(errors.category)}
            >
              <option value="">Select category</option>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
            {fieldError('category')}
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
              onChange={(event) => change('amount', event.target.value)}
              aria-invalid={Boolean(errors.amount)}
            />
            {fieldError('amount')}
          </label>
        </div>

        <div className="form-field-row">
          <label className="field">
            <span>Paid by</span>
            <select
              name="paidBy"
              value={formValues.paidBy}
              onChange={(event) => change('paidBy', event.target.value)}
              aria-invalid={Boolean(errors.paidBy)}
            >
              <option value="">Select a roommate</option>
              {members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
            </select>
            {fieldError('paidBy')}
          </label>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              name="date"
              value={formValues.date}
              onChange={(event) => change('date', event.target.value)}
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Split type</span>
          <select
            value={formValues.splitType}
            onChange={(event) => change('splitType', event.target.value)}
          >
            <option value="equal">Split equally</option>
            <option value="unequal">Set individual shares</option>
          </select>
        </label>

        {formValues.splitType === 'unequal' && (
          <div className="custom-shares">
            <strong>Each roommate&apos;s share</strong>
            <div className="custom-shares-list">
              {members.map((member) => (
                <label className="field" key={member.id}>
                  <span>{member.name} (₹)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formValues.shares?.[member.id] ?? ''}
                    onChange={(event) => changeShare(member.id, event.target.value)}
                    aria-invalid={Boolean(errors.shares)}
                  />
                </label>
              ))}
            </div>
            {fieldError('shares')}
            <span className="split-note">All shares must add up to the expense total.</span>
          </div>
        )}

        <div className="split-note">
          <span aria-hidden="true">✳</span>
          {formValues.splitType === 'equal'
            ? `Split equally between ${members.length} roommates`
            : 'Member shares are checked against the total before saving'}
        </div>
        {submitError && <p className="form-error-banner" role="alert">{submitError}</p>}
        <div className="expense-form-actions">
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add expense'}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
          {isEditing && <button className="cancel-button" type="button" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </section>
  )
}

export default ExpenseForm
```

### File 10: client/src/components/ExpenseTable.jsx

```jsx
import { useState } from 'react'

function getId(value) {
  return typeof value === 'string' ? value : value?.id ?? value?._id ?? ''
}

function ExpenseTable({ categories, expenses, members, onDelete, onEdit, onMarkPaid, userId }) {
  const [selectedCategory, setSelectedCategory] = useState('All categories')
  const [expandedExpenseId, setExpandedExpenseId] = useState(null)
  const filteredExpenses = selectedCategory === 'All categories'
    ? expenses
    : expenses.filter((expense) => expense.category === selectedCategory)

  function getMemberName(value) {
    const memberId = getId(value)
    return members.find((member) => member.id === memberId)?.name
      ?? value?.name
      ?? 'Unknown'
  }

  return (
    <section className="panel history-panel">
      <div className="history-heading">
        <div>
          <h3>Recent activity</h3>
          <p>Your household&apos;s shared spending.</p>
        </div>
        <label className="visually-hidden" htmlFor="category-filter">Filter expenses by category</label>
        <select
          className="category-filter"
          id="category-filter"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option>All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="table-empty-state">
          <span aria-hidden="true">◌</span>
          <strong>{expenses.length ? 'No expenses in this category' : 'No expenses here yet'}</strong>
          <p>{expenses.length ? 'Choose a different category or add an expense.' : 'Add an expense to start tracking shared costs.'}</p>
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
                <th scope="col">Payments</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense) => {
                const expanded = expandedExpenseId === expense.id
                return (
                  <FragmentRow
                    key={expense.id}
                    categories={categories}
                    expense={expense}
                    expanded={expanded}
                    getMemberName={getMemberName}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onMarkPaid={onMarkPaid}
                    onToggle={() => setExpandedExpenseId(expanded ? null : expense.id)}
                    userId={userId}
                  />
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="history-footer">
        <span>{filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'}</span>
        <span>Balances split from all room expenses</span>
      </div>
    </section>
  )
}

function FragmentRow({
  categories,
  expense,
  expanded,
  getMemberName,
  onDelete,
  onEdit,
  onMarkPaid,
  onToggle,
  userId,
}) {
  const ownShare = expense.shares.find((share) => getId(share.member) === userId)
  const paidShares = expense.shares.filter((share) => share.paid).length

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
        <td className="paid-by-cell">{getMemberName(expense.paidBy)}</td>
        <td className="date-cell">{formatDate(expense.date)}</td>
        <td className="amount-cell">{formatCurrency(expense.amount)}</td>
        <td className="payment-status-cell">
          {ownShare && !ownShare.paid ? (
            <button
              className="mark-paid-button"
              type="button"
              onClick={() => onMarkPaid(expense.id)}
            >
              Mark my share paid
            </button>
          ) : ownShare ? (
            <span className="paid-badge">✓ Paid</span>
          ) : (
            <span>{paidShares}/{expense.shares.length} paid</span>
          )}
        </td>
        <td>
          <div className="row-actions">
            <button type="button" aria-label={`${expanded ? 'Hide' : 'View'} details for ${expense.title}`} title="Toggle details" onClick={onToggle}>
              {expanded ? '⌃' : '⌄'}
            </button>
            <button type="button" aria-label={`Edit ${expense.title}`} title="Edit expense" onClick={() => onEdit(expense)}>✎</button>
            <button type="button" aria-label={`Delete ${expense.title}`} title="Delete expense" onClick={() => onDelete(expense.id)}>×</button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="expense-detail-row">
          <td colSpan={6}>
            <div>
              <span><strong>Category:</strong> {categories.includes(expense.category) ? expense.category : 'Other'}</span>
              <span><strong>Paid in full by:</strong> {getMemberName(expense.paidBy)}</span>
              <span><strong>Share breakdown:</strong> {expense.shares.map((share) => (
                `${getMemberName(share.member)} ${formatCurrency(share.amount)} (${share.paid ? 'paid' : 'pending'})`
              )).join(' · ')}</span>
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

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default ExpenseTable
```

### File 11: client/src/components/Notification.jsx

```jsx
function Notification({ notification, onDismiss }) {
  if (!notification) return null

  return (
    <div className={`toast toast-${notification.type ?? 'success'}`} role="status" aria-live="polite">
      <span aria-hidden="true">{notification.type === 'error' ? '!' : '✓'}</span>
      <p>{notification.message}</p>
      <button type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button>
    </div>
  )
}

export default Notification
```

### File 12: client/src/components/OnlineStatus.jsx

```jsx
function OnlineStatus({ online }) {
  return (
    <span className={`online-status ${online ? 'is-online' : 'is-offline'}`} aria-label={online ? 'Online' : 'Offline'}>
      <i aria-hidden="true" />
      {online ? 'Online' : 'Offline'}
    </span>
  )
}

export default OnlineStatus
```

### File 13: client/src/components/RoomMembers.jsx

```jsx
import OnlineStatus from './OnlineStatus.jsx'

function RoomMembers({ members, onlineUserIds = [] }) {
  if (members.length === 0) {
    return <div className="member-empty-state">Room members will appear here.</div>
  }

  return (
    <div className="member-grid" id="room-members">
      {members.map((member) => {
        const isOwed = member.balance >= 0
        return (
          <article className="member-card" key={member.id}>
            <span className={`avatar avatar-${member.color}`}>{getInitials(member.name)}</span>
            <span className="member-info">
              <strong>{member.name}</strong>
              <span className="member-presence">
                <small>{member.role}</small>
                <OnlineStatus online={onlineUserIds.includes(member.id)} />
              </span>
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
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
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

### File 14: client/src/components/Sidebar.jsx

```jsx
function Sidebar({
  memberCount,
  onAddMembers,
  onCreateRoom,
  onLogout,
  onSelectRoom,
  roomId,
  roomName,
  rooms,
  userName,
}) {
  return (
    <aside className="sidebar">
      <a className="sidebar-brand" href="#overview" aria-label="SmartRoom home">
        <span className="brand-symbol" aria-hidden="true">S</span>
        <span>smartroom</span>
      </a>

      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        <a className="side-link side-link-active" href="#overview"><span className="side-icon" aria-hidden="true">⌂</span> Overview</a>
        <a className="side-link" href="#room-members">
          <span className="side-icon" aria-hidden="true">♧</span> Roommates
          <span className="side-link-count">{memberCount}</span>
        </a>
        <a className="side-link" href="#expense-history"><span className="side-icon" aria-hidden="true">▤</span> Expenses</a>
        <button className="mobile-logout" type="button" onClick={onLogout} aria-label="Sign out" title="Sign out">↪</button>
      </nav>

      <div className="sidebar-label rooms-label">YOUR SPACE</div>
      {rooms.length > 0 ? (
        <label className="room-switcher room-switcher-select">
          <span className="room-switcher-icon" aria-hidden="true">⌂</span>
          <span className="room-select-copy">
            <strong>Selected room</strong>
            <select value={roomId} onChange={(event) => onSelectRoom(event.target.value)} aria-label="Select a room">
              {rooms.map((room) => <option key={room.id} value={room.id}>{room.roomName}</option>)}
            </select>
          </span>
          <span className="room-chevron" aria-hidden="true">⌄</span>
        </label>
      ) : (
        <div className="room-switcher"><span className="room-switcher-icon" aria-hidden="true">⌂</span><span><strong>No rooms yet</strong><small>Create your first room</small></span></div>
      )}
      <button className="sidebar-create-room" type="button" onClick={onCreateRoom}>＋ Create a room</button>
      {roomId && <button className="sidebar-create-room" type="button" onClick={onAddMembers}>＋ Add roommates</button>}

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <span className="help-mark" aria-hidden="true">?</span>
          <span><strong>SmartRoom connected</strong><small>Your room data syncs securely.</small></span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className="profile-row">
          <span className="avatar avatar-violet">{getInitials(userName)}</span>
          <span className="profile-copy"><strong>{userName}</strong><small>Account</small></span>
          <button className="logout-button" type="button" onClick={onLogout} aria-label="Sign out" title="Sign out">↪</button>
        </div>
      </div>
    </aside>
  )
}

function getInitials(name = '') {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
}

export default Sidebar
```

### File 15: client/src/context/SocketContext.jsx

```jsx
import { createContext, useEffect, useMemo, useState } from 'react'
import { createRoomSocket } from '../services/socket.js'

export const SocketContext = createContext(null)

export function SocketProvider({ token, children }) {
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    if (!token) {
      setSocket(null)
      return undefined
    }

    const connection = createRoomSocket(token)
    setSocket(connection)
    connection.connect()

    return () => {
      connection.removeAllListeners()
      connection.disconnect()
    }
  }, [token])

  const value = useMemo(() => ({ socket }), [socket])
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}
```

### File 16: client/src/hooks/useSocket.js

```js
import { useContext, useEffect, useRef } from 'react'
import { SocketContext } from '../context/SocketContext.jsx'

export function useSocketContext() {
  return useContext(SocketContext)?.socket ?? null
}

export function useSocket(eventName, handler) {
  const socket = useSocketContext()
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  useEffect(() => {
    if (!socket) return undefined
    const listener = (...args) => handlerRef.current(...args)
    socket.on(eventName, listener)
    return () => socket.off(eventName, listener)
  }, [socket, eventName])
}
```

### File 17: client/src/index.css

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

* { box-sizing: border-box; }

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

button, input, select { font: inherit; }

button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible {
  outline: 3px solid rgb(129 120 231 / 35%);
  outline-offset: 2px;
}

::selection {
  background: #e5e1ff;
  color: #292d48;
}
```

### File 18: client/src/main.jsx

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

### File 19: client/src/services/api.js

```js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('smartroom_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || (error.code === 'ECONNABORTED'
        ? 'The server took too long to respond. Please try again.'
        : error.request
          ? 'Could not reach SmartRoom. Check that the backend is running.'
          : 'Unable to complete the request.')
    return Promise.reject(Object.assign(new Error(message), {
      status: error.response?.status,
      cause: error,
    }))
  },
)

export async function registerUser(values) {
  const { data } = await api.post('/auth/register', values)
  return data
}

export async function loginUser(values) {
  const { data } = await api.post('/auth/login', values)
  return data
}

export async function getProfile() {
  const { data } = await api.get('/auth/profile')
  return data.user
}

export async function getRooms() {
  const { data } = await api.get('/rooms')
  return data.rooms
}

export async function getRoom(roomId) {
  const { data } = await api.get(`/rooms/${roomId}`)
  return data.room
}

export async function getRoomActivities(roomId) {
  const { data } = await api.get(`/rooms/${roomId}/activities`)
  return data.activities
}

export async function createRoom(values) {
  const { data } = await api.post('/rooms', values)
  return data.room
}

export async function addRoomMembers(roomId, members) {
  const { data } = await api.post(`/rooms/${roomId}/members`, { members })
  return data.room
}

export async function getRoomExpenses(roomId) {
  const { data } = await api.get(`/expenses/room/${roomId}`)
  return data.expenses
}

export async function getRoomBalances(roomId) {
  const { data } = await api.get(`/expenses/room/${roomId}/balances`)
  return data
}

export async function createExpense(values) {
  const { data } = await api.post('/expenses', values)
  return data.expense
}

export async function updateExpense(expenseId, values) {
  const { data } = await api.put(`/expenses/${expenseId}`, values)
  return data.expense
}

export async function deleteExpense(expenseId) {
  const { data } = await api.delete(`/expenses/${expenseId}`)
  return data
}

export async function markExpensePaid(expenseId) {
  const { data } = await api.patch(`/expenses/${expenseId}/payment`, { paid: true })
  return data.expense
}

export default api
```

### File 20: client/src/services/socket.js

```js
import { io } from 'socket.io-client'

const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

export function createRoomSocket(token) {
  return io(socketUrl, {
    autoConnect: false,
    auth: { token },
  })
}
```

### File 21: client/src/utils/expenseSplit.js

```js
export function calculateMemberBalances(members, expenses) {
  const balances = new Map(members.map((member) => [member.id, 0]))

  expenses.forEach((expense) => {
    const payerId = getId(expense.paidBy)
    expense.shares?.forEach((share) => {
      const memberId = getId(share.member)
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const shareCents = Math.round(share.amount * 100)
        balances.set(payerId, balances.get(payerId) + shareCents)
        balances.set(memberId, balances.get(memberId) - shareCents)
      }
    })
  })

  return members.map((member) => ({
    ...member,
    balance: balances.get(member.id) / 100,
  }))
}

function getId(value) {
  return typeof value === 'string' ? value : value?.id ?? value?._id ?? ''
}
```

### File 22: client/src/utils/validation.js

```js
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim())
}

export function validateLogin(values) {
  const errors = {}
  const email = values.email.trim()
  if (!email) errors.email = 'Email address is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'
  if (!values.password) errors.password = 'Password is required.'
  return errors
}

export function validateSignup(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Full name is required.'

  const email = values.email.trim()
  if (!email) errors.email = 'Email address is required.'
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.'

  if (!values.password) errors.password = 'Password is required.'
  else if (values.password.length < 8) errors.password = 'Use at least 8 characters.'

  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password.'
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.'

  if (!values.roomName.trim()) errors.roomName = 'Room name is required.'
  return errors
}

export function validateExpense(values, categories, members) {
  const errors = {}
  if (!values.title.trim()) errors.title = 'Expense title is required.'
  if (!String(values.amount).trim()) errors.amount = 'Amount is required.'
  else if (!Number.isFinite(Number(values.amount)) || Number(values.amount) <= 0) {
    errors.amount = 'Enter an amount greater than ₹0.'
  }
  if (!values.category) errors.category = 'Select an expense category.'
  else if (!categories.includes(values.category)) errors.category = 'Choose a category from the list.'
  if (!values.paidBy) errors.paidBy = 'Select who paid for this expense.'
  else if (!members.some((member) => member.id === values.paidBy)) errors.paidBy = 'Choose a current room member.'
  if (values.splitType === 'unequal') {
    const total = Number(values.amount)
    const rawShares = members.map((member) => values.shares?.[member.id])
    const shares = rawShares.map(Number)
    if (rawShares.some((share) => share === undefined || String(share).trim() === '')
      || shares.some((share) => !Number.isFinite(share) || share < 0)) {
      errors.shares = 'Enter a non-negative share for every roommate.'
    } else if (Math.round(shares.reduce((sum, share) => sum + share, 0) * 100) !== Math.round(total * 100)) {
      errors.shares = 'Roommate shares must add up to the full expense amount.'
    }
  }
  return errors
}

export function validateRoom(values) {
  const errors = { roommates: [] }
  if (!values.roomName.trim()) errors.roomName = 'Room name is required.'
  if (!Array.isArray(values.roommates) || values.roommates.length === 0) {
    errors.roommatesGeneral = 'Add at least one roommate to this room.'
    return errors
  }

  values.roommates.forEach((roommate, index) => {
    const roommateErrors = {}
    if (!roommate.name.trim()) roommateErrors.name = 'Roommate name is required.'
    const email = roommate.email.trim()
    if (!email) roommateErrors.email = 'Email address is required.'
    else if (!isValidEmail(email)) roommateErrors.email = 'Enter a valid email address.'
    errors.roommates[index] = roommateErrors
  })

  if (errors.roommates.every((item) => Object.keys(item).length === 0)) delete errors.roommates
  return errors
}
```

### File 23: client/src/utils/validation.test.js

```js
import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateMemberBalances } from './expenseSplit.js'
import { validateExpense, validateLogin, validateRoom, validateSignup } from './validation.js'

const members = [
  { id: 'arun', name: 'Arun' },
  { id: 'bala', name: 'Bala' },
  { id: 'charan', name: 'Charan' },
  { id: 'david', name: 'David' },
]

test('login and signup enforce their required fields', () => {
  assert.equal(validateLogin({ email: '', password: '' }).email, 'Email address is required.')
  assert.equal(validateLogin({ email: 'bad', password: 'pass' }).email, 'Enter a valid email address.')
  const errors = validateSignup({
    name: '',
    email: 'maya@example.com',
    password: 'short',
    confirmPassword: 'different',
    roomName: '',
  })
  assert.equal(errors.name, 'Full name is required.')
  assert.equal(errors.password, 'Use at least 8 characters.')
  assert.equal(errors.confirmPassword, 'Passwords do not match.')
  assert.equal(errors.roomName, 'Room name is required.')
})

test('expense validation requires a positive amount and selected room fields', () => {
  const errors = validateExpense(
    { title: '', amount: '0', category: '', paidBy: '', splitType: 'equal', shares: {} },
    ['Rent', 'Other'],
    members,
  )
  assert.equal(errors.title, 'Expense title is required.')
  assert.equal(errors.amount, 'Enter an amount greater than ₹0.')
  assert.equal(errors.category, 'Select an expense category.')
  assert.equal(errors.paidBy, 'Select who paid for this expense.')
})

test('custom shares must sum to the expense total', () => {
  const errors = validateExpense(
    {
      title: 'Food',
      amount: '100',
      category: 'Groceries',
      paidBy: 'arun',
      splitType: 'unequal',
      shares: { arun: '25', bala: '25', charan: '25', david: '20' },
    },
    ['Groceries'],
    members,
  )
  assert.equal(errors.shares, 'Roommate shares must add up to the full expense amount.')
  const missingShare = validateExpense({
    title: 'Food',
    amount: '100',
    category: 'Groceries',
    paidBy: 'arun',
    splitType: 'unequal',
    shares: { arun: '', bala: '100', charan: '0', david: '0' },
  }, ['Groceries'], members)
  assert.equal(missingShare.shares, 'Enter a non-negative share for every roommate.')
})

test('room validation checks roommate name and email', () => {
  const errors = validateRoom({
    roomName: 'Maple House',
    roommates: [{ name: '', email: 'invalid' }],
  })
  assert.equal(errors.roommates[0].name, 'Roommate name is required.')
  assert.equal(errors.roommates[0].email, 'Enter a valid email address.')
})

test('valid account and expense data passes client validation', () => {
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
    splitType: 'unequal',
    shares: { arun: '850.50', bala: '0', charan: '0', david: '0' },
  }, ['Rent', 'Other'], members), {})
})

test('client balances use payer net of their own share', () => {
  const balances = calculateMemberBalances(members, [{
    amount: 4000,
    paidBy: 'arun',
    shares: members.map((member) => ({ member: member.id, amount: 1000 })),
  }])
  assert.deepEqual(balances.map((member) => member.balance), [3000, -1000, -1000, -1000])
})

test('paid shares no longer appear as outstanding balances', () => {
  const balances = calculateMemberBalances(members, [{
    amount: 4000,
    paidBy: 'arun',
    shares: members.map((member) => ({
      member: member.id,
      amount: 1000,
      paid: member.id === 'arun' || member.id === 'bala',
    })),
  }])
  assert.deepEqual(balances.map((member) => member.balance), [2000, 0, -1000, -1000])
})
```

### File 24: server/.env.example

```dotenv
MONGO_URI=
JWT_SECRET=
PORT=5000
CLIENT_URL=http://localhost:5173
```

### File 25: server/config/db.js

```js
const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not configured.');
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');
}

module.exports = connectDB;
```

### File 26: server/controllers/authController.js

```js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function issueToken(user) {
  return jwt.sign(
    { userId: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password) {
    throw new AppError(400, 'Name, email, and password are required.');
  }
  if (name.trim().length > 100) throw new AppError(400, 'Name must be 100 characters or fewer.');
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) throw new AppError(400, 'Enter a valid email address.');
  if (password.length < 8) throw new AppError(400, 'Password must be at least 8 characters.');

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) throw new AppError(409, 'An account with this email already exists.');

  let user;
  try {
    user = await User.create({ name: name.trim(), email: normalizedEmail, password });
  } catch (error) {
    if (error.code === 11000) throw new AppError(409, 'An account with this email already exists.');
    throw error;
  }

  return res.status(201).json({
    message: 'Registration successful.',
    token: issueToken(user),
    user: toSafeUser(user),
  });
}

async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password) {
    throw new AppError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError(401, 'Invalid email or password.');
  }

  return res.json({
    message: 'Login successful.',
    token: issueToken(user),
    user: toSafeUser(user),
  });
}

async function getProfile(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(404, 'User profile not found.');
  return res.json({ user: toSafeUser(user) });
}

module.exports = { getProfile, login, register };
```

### File 27: server/controllers/expenseController.js

```js
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { CATEGORIES, calculateBalances, calculateShares } = require('../utils/expenseSplit');
const { createActivity, publishActivity, publishRoomEvent } = require('../utils/roomEvents');

function isValidId(value) {
  return mongoose.isValidObjectId(value);
}

async function findAuthorizedRoom(roomId, userId) {
  if (!isValidId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: userId });
  if (!room) throw new AppError(404, 'Room not found.');
  return room;
}

function validateExpenseInput(body) {
  const { title, amount, category, paidBy, splitType = 'equal', shares } = body;
  if (typeof title !== 'string' || !title.trim()) {
    throw new AppError(400, 'Expense title is required.');
  }
  if (title.trim().length > 120) throw new AppError(400, 'Expense title must be 120 characters or fewer.');
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new AppError(400, 'Expense amount must be a valid positive number.');
  }
  if (!CATEGORIES.includes(category)) throw new AppError(400, 'Select a valid expense category.');
  if (!isValidId(paidBy)) throw new AppError(400, 'Select a valid room member who paid.');
  return { title: title.trim(), amount: Number(amount), category, paidBy, splitType, shares };
}

function formatExpenseInput(input, roomId, memberIds, date, previousExpense = null) {
  const calculatedShares = calculateShares({
    amount: input.amount,
    splitType: input.splitType,
    memberIds,
    shares: input.shares,
  });
  if (!memberIds.some((memberId) => String(memberId) === String(input.paidBy))) {
    throw new AppError(400, 'The payer must be a member of this room.');
  }
  const parsedDate = date === undefined ? new Date() : new Date(date);
  if (Number.isNaN(parsedDate.getTime())) throw new AppError(400, 'Enter a valid expense date.');
  const payerId = String(input.paidBy);
  const canKeepPaymentStatus = previousExpense
    && String(previousExpense.paidBy) === payerId;
  const previousShares = new Map(
    (previousExpense?.shares ?? []).map((share) => [String(share.member), share]),
  );
  const shares = calculatedShares.map((share) => {
    const memberId = String(share.member);
    const previous = previousShares.get(memberId);
    const unchanged = canKeepPaymentStatus && previous
      && Math.round(previous.amount * 100) === Math.round(share.amount * 100);
    return {
      ...share,
      paid: memberId === payerId || Boolean(unchanged && previous.paid),
      paidAt: memberId === payerId ? null : unchanged ? previous.paidAt : null,
    };
  });

  return {
    title: input.title,
    amount: input.amount,
    category: input.category,
    paidBy: input.paidBy,
    room: roomId,
    splitType: input.splitType,
    shares,
    date: parsedDate,
  };
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

async function getActorName(userId) {
  const actor = await User.findById(userId).select('name');
  if (!actor) throw new AppError(404, 'User profile not found.');
  return actor.name;
}

async function createExpense(req, res) {
  const input = validateExpenseInput(req.body ?? {});
  const roomId = req.body.roomId;
  const room = await findAuthorizedRoom(roomId, req.userId);
  const expense = await Expense.create(
    formatExpenseInput(input, room._id, room.members, req.body.date),
  );
  await expense.populate([
    { path: 'paidBy', select: 'name email' },
    { path: 'shares.member', select: 'name email' },
  ]);
  const actorName = await getActorName(req.userId);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'expense.created',
    message: `${actorName} added ${formatCurrency(expense.amount)} for ${expense.category.toLowerCase()}.`,
    expenseId: expense._id,
    metadata: { expenseTitle: expense.title },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'expense:created', {
    expenseId: expense._id.toString(),
  });
  return res.status(201).json({ message: 'Expense added.', expense });
}

async function getRoomExpenses(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const expenses = await Expense.find({ room: room._id })
    .sort({ date: -1, createdAt: -1 })
    .populate('paidBy', 'name email')
    .populate('shares.member', 'name email');
  return res.json({ expenses });
}

async function getRoomBalances(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const expenses = await Expense.find({ room: room._id }).select('amount paidBy shares');
  const balances = calculateBalances(room.members, expenses);
  return res.json({
    balances,
    total: Math.round(expenses.reduce((total, expense) => total + expense.amount, 0) * 100) / 100,
  });
}

async function updateExpense(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  const existing = await Expense.findById(req.params.expenseId);
  if (!existing) throw new AppError(404, 'Expense not found.');
  const room = await findAuthorizedRoom(existing.room, req.userId);
  const input = validateExpenseInput({ ...existing.toObject(), ...req.body });
  const updated = await Expense.findOneAndUpdate(
    { _id: existing._id, room: room._id },
    formatExpenseInput(
      input,
      room._id,
      room.members,
      req.body.date === undefined ? existing.date : req.body.date,
      existing,
    ),
    { new: true, runValidators: true },
  )
    .populate('paidBy', 'name email')
    .populate('shares.member', 'name email');
  if (!updated) throw new AppError(404, 'Expense not found.');
  const actorName = await getActorName(req.userId);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'expense.updated',
    message: `${actorName} updated ${updated.title}.`,
    expenseId: updated._id,
    metadata: { expenseTitle: updated.title },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'expense:updated', {
    expenseId: updated._id.toString(),
  });
  return res.json({ message: 'Expense updated.', expense: updated });
}

async function deleteExpense(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  const expense = await Expense.findById(req.params.expenseId);
  if (!expense) throw new AppError(404, 'Expense not found.');
  const room = await findAuthorizedRoom(expense.room, req.userId);
  const actorName = await getActorName(req.userId);
  const expenseTitle = expense.title;
  const expenseId = expense._id.toString();
  await expense.deleteOne();
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'expense.deleted',
    message: `${actorName} deleted ${expenseTitle}.`,
    expenseId,
    metadata: { expenseTitle },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'expense:deleted', { expenseId });
  return res.json({ message: 'Expense deleted.' });
}

async function updatePayment(req, res) {
  if (!isValidId(req.params.expenseId)) throw new AppError(400, 'Invalid expense ID.');
  if (req.body?.paid !== true) throw new AppError(400, 'Payment status can only be marked as paid.');

  const expense = await Expense.findById(req.params.expenseId);
  if (!expense) throw new AppError(404, 'Expense not found.');
  const room = await findAuthorizedRoom(expense.room, req.userId);
  const requestedShare = expense.shares.find((item) => String(item.member) === req.userId);
  if (!requestedShare || String(expense.paidBy) === req.userId) {
    throw new AppError(403, 'You do not have an outstanding share for this expense.');
  }
  if (requestedShare.paid) {
    await expense.populate([
      { path: 'paidBy', select: 'name email' },
      { path: 'shares.member', select: 'name email' },
    ]);
    return res.json({ message: 'This payment is already marked as paid.', expense });
  }

  const paidAt = new Date();
  const updatedExpense = await Expense.findOneAndUpdate(
    {
      _id: expense._id,
      room: room._id,
      shares: {
        $elemMatch: {
          member: req.userId,
          paid: { $ne: true },
        },
      },
    },
    {
      $set: {
        'shares.$.paid': true,
        'shares.$.paidAt': paidAt,
      },
    },
    { new: true, runValidators: true },
  );
  if (!updatedExpense) {
    const current = await Expense.findById(expense._id)
      .populate('paidBy', 'name email')
      .populate('shares.member', 'name email');
    if (!current) throw new AppError(404, 'Expense not found.');
    return res.json({ message: 'This payment is already marked as paid.', expense: current });
  }
  await updatedExpense.populate([
    { path: 'paidBy', select: 'name email' },
    { path: 'shares.member', select: 'name email' },
  ]);

  const actorName = await getActorName(req.userId);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'payment.completed',
    message: `${actorName} paid ${formatCurrency(requestedShare.amount)} for ${expense.title}.`,
    expenseId: updatedExpense._id,
    metadata: { memberId: req.userId, amount: requestedShare.amount },
  });
  publishActivity(io, activity);
  publishRoomEvent(io, room._id.toString(), 'payment:updated', {
    expenseId: updatedExpense._id.toString(),
    memberId: req.userId,
  });
  return res.json({ message: 'Payment marked as paid.', expense: updatedExpense });
}

module.exports = {
  createExpense,
  deleteExpense,
  getRoomBalances,
  getRoomExpenses,
  updatePayment,
  updateExpense,
};
```

### File 28: server/controllers/roomController.js

```js
const mongoose = require('mongoose');
const Activity = require('../models/Activity');
const Room = require('../models/Room');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const {
  createActivity,
  publishActivity,
  publishRoomEvent,
} = require('../utils/roomEvents');

function isValidId(value) {
  return mongoose.isValidObjectId(value);
}

async function getRooms(req, res) {
  const rooms = await Room.find({ members: req.userId })
    .sort({ createdAt: -1 })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  return res.json({ rooms });
}

async function getRoom(req, res) {
  if (!isValidId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({
    _id: req.params.roomId,
    members: req.userId,
  })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  if (!room) throw new AppError(404, 'Room not found.');
  return res.json({ room });
}

async function getRoomActivities(req, res) {
  if (!isValidId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
  if (!room) throw new AppError(404, 'Room not found.');
  const activities = await Activity.find({ room: room._id })
    .sort({ createdAt: -1 })
    .limit(40)
    .populate('actor', 'name');
  return res.json({
    activities: activities.map((activity) => ({
      id: activity._id.toString(),
      roomId: activity.room.toString(),
      actor: {
        id: activity.actor._id.toString(),
        name: activity.actor.name,
      },
      type: activity.type,
      message: activity.message,
      expenseId: activity.expenseId?.toString() ?? null,
      metadata: activity.metadata,
      createdAt: activity.createdAt,
    })),
  });
}

async function createRoom(req, res) {
  const { roomName, members = [] } = req.body ?? {};
  if (typeof roomName !== 'string' || !roomName.trim()) {
    throw new AppError(400, 'Room name is required.');
  }
  if (roomName.trim().length > 100) throw new AppError(400, 'Room name must be 100 characters or fewer.');
  if (!Array.isArray(members)) throw new AppError(400, 'Room members must be a list.');

  const memberEmails = members.map((member) => {
    if (!member || typeof member.email !== 'string' || !member.email.trim()) {
      throw new AppError(400, 'Each roommate must have a valid email address.');
    }
    return member.email.trim().toLowerCase();
  });
  if (new Set(memberEmails).size !== memberEmails.length) {
    throw new AppError(400, 'A roommate email can only be added once.');
  }

  const matchingUsers = memberEmails.length
    ? await User.find({ email: { $in: memberEmails } }).select('name email')
    : [];
  if (matchingUsers.length !== memberEmails.length) {
    const found = new Set(matchingUsers.map((user) => user.email));
    const missingEmail = memberEmails.find((email) => !found.has(email));
    throw new AppError(404, `No SmartRoom account was found for ${missingEmail}. Ask them to sign up first.`);
  }
  if (matchingUsers.some((user) => user._id.toString() === req.userId)) {
    throw new AppError(400, 'You are already included as the room organizer.');
  }

  const room = await Room.create({
    roomName: roomName.trim(),
    createdBy: req.userId,
    members: [req.userId, ...matchingUsers.map((user) => user._id)],
  });
  await room.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'members', select: 'name email createdAt' },
  ]);
  const actor = await User.findById(req.userId).select('name');
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'room.created',
    message: `${actor.name} created ${room.roomName}.`,
    metadata: { roomName: room.roomName },
  });
  publishActivity(io, activity, matchingUsers.map((user) => user._id.toString()));
  publishRoomEvent(io, room._id.toString(), 'room:members-updated', {
    memberIds: room.members.map((member) => member._id.toString()),
  });
  return res.status(201).json({ message: 'Room created.', room });
}

async function addRoomMembers(req, res) {
  if (!isValidId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  const { members } = req.body ?? {};
  if (!Array.isArray(members) || members.length === 0) {
    throw new AppError(400, 'Add at least one roommate.');
  }

  const room = await Room.findOne({ _id: req.params.roomId, members: req.userId });
  if (!room) throw new AppError(404, 'Room not found.');

  const emails = members.map((member) => {
    if (!member || typeof member.email !== 'string' || !member.email.trim()) {
      throw new AppError(400, 'Each roommate must have a valid email address.');
    }
    return member.email.trim().toLowerCase();
  });
  if (new Set(emails).size !== emails.length) {
    throw new AppError(400, 'A roommate email can only be added once.');
  }
  const users = await User.find({ email: { $in: emails } }).select('name email');
  if (users.length !== emails.length) {
    const found = new Set(users.map((user) => user.email));
    const missingEmail = emails.find((email) => !found.has(email));
    throw new AppError(404, `No SmartRoom account was found for ${missingEmail}.`);
  }

  const existing = new Set(room.members.map(String));
  const duplicate = users.find((user) => existing.has(user._id.toString()));
  if (duplicate) throw new AppError(409, `${duplicate.name} is already a room member.`);

  room.members.push(...users.map((user) => user._id));
  await room.save();
  await room.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'members', select: 'name email createdAt' },
  ]);
  const names = users.map((user) => user.name);
  const io = req.app.get('io');
  const activity = await createActivity({
    roomId: room._id,
    actorId: req.userId,
    type: 'member.joined',
    message: `${names.join(', ')} joined ${room.roomName}.`,
    metadata: { roomName: room.roomName, memberIds: users.map((user) => user._id.toString()) },
  });
  publishActivity(io, activity, users.map((user) => user._id.toString()));
  publishRoomEvent(io, room._id.toString(), 'room:members-updated', {
    memberIds: room.members.map((member) => member._id.toString()),
  });
  if (io) {
    io.to(`room:${room._id}`).emit('member:joined', {
      roomId: room._id.toString(),
      members: users.map((user) => ({ id: user._id.toString(), name: user.name })),
    });
  }
  return res.json({ message: 'Room members added.', room });
}

module.exports = { addRoomMembers, createRoom, getRoom, getRoomActivities, getRooms };
```

### File 29: server/middleware/authMiddleware.js

```js
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authorization = req.get('Authorization');
  if (!authorization) {
    return res.status(401).json({ message: 'Authorization token is required.' });
  }

  const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return res.status(401).json({ message: 'Authorization header must use the Bearer token format.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof decoded === 'string' || typeof decoded.userId !== 'string') {
      return res.status(401).json({ message: 'Invalid or expired token.' });
    }
    req.userId = decoded.userId;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = authenticateToken;
```

### File 30: server/models/Activity.js

```js
const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'room.created',
        'expense.created',
        'expense.updated',
        'expense.deleted',
        'payment.completed',
        'member.joined',
      ],
    },
    message: {
      type: String,
      required: true,
      maxlength: 240,
    },
    expenseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Expense',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

activitySchema.index({ room: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
```

### File 31: server/models/Expense.js

```js
const mongoose = require('mongoose');

const expenseShareSchema = new mongoose.Schema(
  {
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false },
);

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    category: {
      type: String,
      required: true,
      enum: ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'],
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      required: true,
      index: true,
    },
    splitType: {
      type: String,
      enum: ['equal', 'unequal'],
      default: 'equal',
      required: true,
    },
    shares: {
      type: [expenseShareSchema],
      required: true,
      validate: {
        validator(shares) {
          return Array.isArray(shares) && shares.length > 0;
        },
        message: 'Expense shares are required.',
      },
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model('Expense', expenseSchema);
```

### File 32: server/models/Room.js

```js
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
  },
  { timestamps: true },
);

roomSchema.index({ members: 1, createdAt: -1 });

module.exports = mongoose.model('Room', roomSchema);
```

### File 33: server/models/User.js

```js
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

### File 34: server/package.json

```json
{
  "name": "smartroom-exp6-server",
  "version": "1.0.0",
  "private": true,
  "description": "Express and MongoDB API for SmartRoom",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --test"
  },
  "type": "commonjs",
  "dependencies": {
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.13.6",
    "socket.io": "^4.8.1"
  },
  "devDependencies": {
    "socket.io-client": "^4.8.1"
  }
}
```

### File 35: server/routes/authRoutes.js

```js
const express = require('express');
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));
router.get('/profile', authenticateToken, asyncHandler(authController.getProfile));

module.exports = router;
```

### File 36: server/routes/expenseRoutes.js

```js
const express = require('express');
const expenseController = require('../controllers/expenseController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.post('/', asyncHandler(expenseController.createExpense));
router.get('/room/:roomId/balances', asyncHandler(expenseController.getRoomBalances));
router.get('/room/:roomId', asyncHandler(expenseController.getRoomExpenses));
router.patch('/:expenseId/payment', asyncHandler(expenseController.updatePayment));
router.put('/:expenseId', asyncHandler(expenseController.updateExpense));
router.delete('/:expenseId', asyncHandler(expenseController.deleteExpense));

module.exports = router;
```

### File 37: server/routes/roomRoutes.js

```js
const express = require('express');
const roomController = require('../controllers/roomController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/', asyncHandler(roomController.getRooms));
router.post('/', asyncHandler(roomController.createRoom));
router.get('/:roomId/activities', asyncHandler(roomController.getRoomActivities));
router.get('/:roomId', asyncHandler(roomController.getRoom));
router.post('/:roomId/members', asyncHandler(roomController.addRoomMembers));

module.exports = router;
```

### File 38: server/server.js

```js
require('dotenv').config();

const cors = require('cors');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const roomRoutes = require('./routes/roomRoutes');
const attachSocketHandlers = require('./sockets/socketHandler');

const app = express();
const port = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('This frontend origin is not allowed by CORS.'));
  },
}));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/expenses', expenseRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  }
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((item) => item.message).join(' ');
    return res.status(400).json({ message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'A supplied ID or value is invalid.' });
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    message: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  });
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required. Copy .env.example to .env and configure it.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET is required and must contain at least 32 characters.');
  }
  await connectDB();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
    },
  });
  attachSocketHandlers(io);
  app.set('io', io);
  return server.listen(port, () => {
    console.log(`SmartRoom API is listening on port ${port}.`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start SmartRoom API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
```

### File 39: server/sockets/socketAuth.js

```js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function configureSocketAuthentication(io, { UserModel = User } = {}) {
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== 'string' || !token) {
      return next(new Error('Authentication required.'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (typeof decoded === 'string' || typeof decoded.userId !== 'string') {
        return next(new Error('Authentication required.'));
      }

      const query = UserModel.findById(decoded.userId);
      const user = await (typeof query.select === 'function' ? query.select('name') : query);
      if (!user) return next(new Error('Authentication required.'));

      socket.data.userId = user._id.toString();
      socket.data.userName = user.name;
      return next();
    } catch {
      return next(new Error('Authentication required.'));
    }
  });
}

module.exports = configureSocketAuthentication;
```

### File 40: server/sockets/socketHandler.js

```js
const mongoose = require('mongoose');
const Room = require('../models/Room');
const configureSocketAuthentication = require('./socketAuth');
const { roomChannel, userChannel } = require('../utils/roomEvents');

function attachSocketHandlers(io, { RoomModel = Room, UserModel } = {}) {
  configureSocketAuthentication(io, UserModel ? { UserModel } : undefined);
  const presenceByRoom = new Map();

  function removePresence(socket, roomId) {
    const users = presenceByRoom.get(roomId);
    const sockets = users?.get(socket.data.userId);
    if (!sockets) return;

    sockets.delete(socket.id);
    if (sockets.size === 0) {
      users.delete(socket.data.userId);
      io.to(roomChannel(roomId)).emit('user:disconnected', {
        roomId,
        userId: socket.data.userId,
      });
      io.to(roomChannel(roomId)).emit('user:presence', {
        roomId,
        userId: socket.data.userId,
        online: false,
      });
    }
    if (users.size === 0) presenceByRoom.delete(roomId);
  }

  io.on('connection', (socket) => {
    socket.data.joinedRooms = new Set();
    socket.join(userChannel(socket.data.userId));

    socket.on('room:join', async (payload = {}, acknowledge = () => {}) => {
      const roomId = String(payload.roomId ?? '');
      if (!mongoose.isValidObjectId(roomId)) {
        return acknowledge({ ok: false, message: 'A valid room ID is required.' });
      }

      try {
        const authorized = await RoomModel.exists({ _id: roomId, members: socket.data.userId });
        if (!authorized) {
          return acknowledge({ ok: false, message: 'You are not a member of this room.' });
        }

        const firstConnection = !presenceByRoom.get(roomId)?.has(socket.data.userId);
        let users = presenceByRoom.get(roomId);
        if (!users) {
          users = new Map();
          presenceByRoom.set(roomId, users);
        }
        let sockets = users.get(socket.data.userId);
        if (!sockets) {
          sockets = new Set();
          users.set(socket.data.userId, sockets);
        }
        sockets.add(socket.id);
        socket.data.joinedRooms.add(roomId);
        await socket.join(roomChannel(roomId));

        if (firstConnection) {
          io.to(roomChannel(roomId)).emit('user:connected', {
            roomId,
            userId: socket.data.userId,
            userName: socket.data.userName,
          });
          io.to(roomChannel(roomId)).emit('user:presence', {
            roomId,
            userId: socket.data.userId,
            userName: socket.data.userName,
            online: true,
          });
        }
        socket.emit('room:online', {
          roomId,
          userIds: Array.from(users.keys()),
        });
        return acknowledge({ ok: true, roomId });
      } catch {
        return acknowledge({ ok: false, message: 'Unable to join this room right now.' });
      }
    });

    socket.on('room:leave', async (payload = {}, acknowledge = () => {}) => {
      const roomId = String(payload.roomId ?? '');
      if (!socket.data.joinedRooms.has(roomId)) {
        return acknowledge({ ok: true, roomId });
      }
      socket.data.joinedRooms.delete(roomId);
      removePresence(socket, roomId);
      await socket.leave(roomChannel(roomId));
      return acknowledge({ ok: true, roomId });
    });

    socket.on('disconnect', () => {
      for (const roomId of socket.data.joinedRooms) {
        removePresence(socket, roomId);
      }
      socket.data.joinedRooms.clear();
    });
  });

  return { presenceByRoom };
}

module.exports = attachSocketHandlers;
```

### File 41: server/tests/server.test.js

```js
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../server');

let server;
let origin;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

test('health endpoint responds without a database connection', async () => {
  const response = await fetch(`${origin}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('private room routes reject requests without a bearer token', async () => {
  const response = await fetch(`${origin}/api/rooms`);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).message, 'Authorization token is required.');
});

test('unknown paths return a JSON 404 response', async () => {
  const response = await fetch(`${origin}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.equal((await response.json()).message, 'API route not found.');
});
```

### File 42: server/tests/socket.test.js

```js
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const { after, before, test } = require('node:test');
const { Server } = require('socket.io');
const { io: createClient } = require('socket.io-client');
const attachSocketHandlers = require('../sockets/socketHandler');
const { roomChannel } = require('../utils/roomEvents');

process.env.JWT_SECRET = 'test-only-secret-key-with-at-least-thirty-two-characters';

const ROOM_A = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const ROOM_B = 'bbbbbbbbbbbbbbbbbbbbbbbb';
const USER_A = '111111111111111111111111';
const USER_B = '222222222222222222222222';
const userRecords = new Map([
  [USER_A, { _id: USER_A, name: 'Arun' }],
  [USER_B, { _id: USER_B, name: 'Bala' }],
]);
const memberships = new Map([
  [ROOM_A, new Set([USER_A, USER_B])],
  [ROOM_B, new Set([USER_B])],
]);

let server;
let io;
let origin;
let presenceByRoom;

function tokenFor(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '5m' });
}

function connect(token) {
  return new Promise((resolve, reject) => {
    const socket = createClient(origin, {
      auth: { token },
      reconnection: false,
      timeout: 3000,
    });
    socket.once('connect', () => resolve(socket));
    socket.once('connect_error', (error) => {
      socket.close();
      reject(error);
    });
  });
}

function joinRoom(socket, roomId) {
  return new Promise((resolve) => {
    socket.emit('room:join', { roomId }, resolve);
  });
}

function waitForPresence(socket, predicate) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      socket.off('user:presence', listener);
      reject(new Error('Timed out waiting for presence update.'));
    }, 2500);
    function listener(payload) {
      if (!predicate(payload)) return;
      clearTimeout(timeout);
      socket.off('user:presence', listener);
      resolve(payload);
    }
    socket.on('user:presence', listener);
  });
}

before(async () => {
  server = http.createServer();
  io = new Server(server);
  const UserModel = {
    findById(userId) {
      return { select: async () => userRecords.get(String(userId)) ?? null };
    },
  };
  const RoomModel = {
    exists: async ({ _id, members }) =>
      memberships.get(String(_id))?.has(String(members)) ? { _id } : null,
  };
  ({ presenceByRoom } = attachSocketHandlers(io, { RoomModel, UserModel }));
  await new Promise((resolve) => server.listen(0, resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (io) await new Promise((resolve) => io.close(resolve));
});

test('socket handshake rejects missing and invalid JWT credentials', async () => {
  await assert.rejects(connect(), /Authentication required/);
  await assert.rejects(connect('not-a-jwt'), /Authentication required/);
})

test('authenticated members may join authorized rooms only', async () => {
  const socket = await connect(tokenFor(USER_A));
  try {
    const authorized = await joinRoom(socket, ROOM_A);
    assert.equal(authorized.ok, true);

    const unauthorized = await joinRoom(socket, ROOM_B);
    assert.equal(unauthorized.ok, false);
    assert.equal(Boolean(presenceByRoom.get(ROOM_B)?.has(USER_A)), false);
  } finally {
    socket.disconnect();
  }
})

test('room events stay isolated to authorized Socket.IO rooms', async () => {
  const member = await connect(tokenFor(USER_A));
  const unrelated = await connect(tokenFor(USER_B));
  try {
    assert.equal((await joinRoom(member, ROOM_A)).ok, true);
    assert.equal((await joinRoom(unrelated, ROOM_B)).ok, true);

    const received = new Promise((resolve) => member.once('expense:created', resolve));
    let unrelatedReceived = false;
    unrelated.once('expense:created', () => { unrelatedReceived = true });
    io.to(roomChannel(ROOM_A)).emit('expense:created', { roomId: ROOM_A, expenseId: 'expense-1' });
    assert.deepEqual(await received, { roomId: ROOM_A, expenseId: 'expense-1' });
    await new Promise((resolve) => setTimeout(resolve, 50));
    assert.equal(unrelatedReceived, false);
  } finally {
    member.disconnect();
    unrelated.disconnect();
  }
})

test('same user tabs count as one online presence until the last tab leaves', async () => {
  const observer = await connect(tokenFor(USER_B));
  const firstTab = await connect(tokenFor(USER_A));
  const secondTab = await connect(tokenFor(USER_A));
  try {
    assert.equal((await joinRoom(observer, ROOM_A)).ok, true);
    const cameOnline = waitForPresence(observer, (event) => event.userId === USER_A && event.online);
    assert.equal((await joinRoom(firstTab, ROOM_A)).ok, true);
    await cameOnline;

    let duplicateOnlineEvent = false;
    observer.on('user:presence', (event) => {
      if (event.userId === USER_A && event.online) duplicateOnlineEvent = true;
    });
    assert.equal((await joinRoom(secondTab, ROOM_A)).ok, true);
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(duplicateOnlineEvent, false);

    let offlineEvent = false;
    observer.on('user:presence', (event) => {
      if (event.userId === USER_A && !event.online) offlineEvent = true;
    });
    firstTab.disconnect();
    await new Promise((resolve) => setTimeout(resolve, 80));
    assert.equal(offlineEvent, false);

    const wentOffline = waitForPresence(observer, (event) => event.userId === USER_A && !event.online);
    secondTab.disconnect();
    await wentOffline;
    assert.equal(Boolean(presenceByRoom.get(ROOM_A)?.has(USER_A)), false);
  } finally {
    observer.disconnect();
    firstTab.disconnect();
    secondTab.disconnect();
  }
})

test('an authorized member can leave a room without disconnecting', async () => {
  const socket = await connect(tokenFor(USER_A));
  try {
    assert.equal((await joinRoom(socket, ROOM_A)).ok, true);
    const response = await new Promise((resolve) => {
      socket.emit('room:leave', { roomId: ROOM_A }, resolve);
    });
    assert.equal(response.ok, true);
    assert.equal(Boolean(presenceByRoom.get(ROOM_A)?.has(USER_A)), false);
    assert.equal(socket.connected, true);
  } finally {
    socket.disconnect();
  }
})
```

### File 43: server/utils/AppError.js

```js
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = AppError;
```

### File 44: server/utils/asyncHandler.js

```js
function asyncHandler(handler) {
  return function handleAsync(req, res, next) {
    return Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
```

### File 45: server/utils/expenseSplit.js

```js
const AppError = require('./AppError');

const CATEGORIES = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'];

function toCents(value, label) {
  const amount = Number(value);
  const scaledAmount = amount * 100;
  const roundedCents = Math.round(scaledAmount);
  if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(roundedCents)
    || Math.abs(scaledAmount - roundedCents) > 1e-7) {
    throw new AppError(400, `${label} must be a valid amount with at most two decimal places.`);
  }
  return roundedCents;
}

function calculateShares({ amount, splitType = 'equal', memberIds, shares = [] }) {
  const totalCents = toCents(amount, 'Expense amount');
  if (totalCents <= 0) throw new AppError(400, 'Expense amount must be greater than zero.');
  if (!Array.isArray(memberIds) || memberIds.length === 0) {
    throw new AppError(400, 'The room must have at least one member.');
  }

  if (splitType === 'equal') {
    const eachShare = Math.floor(totalCents / memberIds.length);
    const remainder = totalCents % memberIds.length;
    return memberIds.map((member, index) => ({
      member,
      amount: (eachShare + (index < remainder ? 1 : 0)) / 100,
    }));
  }

  if (splitType !== 'unequal') {
    throw new AppError(400, 'Split type must be equal or unequal.');
  }
  if (!Array.isArray(shares) || shares.length !== memberIds.length) {
    throw new AppError(400, 'Provide one share amount for every room member.');
  }

  const memberSet = new Set(memberIds.map(String));
  const seen = new Set();
  const normalized = shares.map((share) => {
    const member = String(share.memberId ?? share.member ?? '');
    if (share.amount === undefined || share.amount === null || String(share.amount).trim() === '') {
      throw new AppError(400, 'Enter a share amount for every room member.');
    }
    if (!memberSet.has(member) || seen.has(member)) {
      throw new AppError(400, 'Each share must reference a different member of this room.');
    }
    seen.add(member);
    return { member, cents: toCents(share.amount, 'Share amount') };
  });

  if (seen.size !== memberSet.size) {
    throw new AppError(400, 'Provide one share amount for every room member.');
  }
  if (normalized.reduce((total, share) => total + share.cents, 0) !== totalCents) {
    throw new AppError(400, 'Individual shares must add up to the full expense amount.');
  }

  return normalized.map(({ member, cents }) => ({ member, amount: cents / 100 }));
}

function calculateBalances(memberIds, expenses) {
  const balances = new Map(memberIds.map((member) => [String(member), 0]));

  for (const expense of expenses) {
    const payerId = String(expense.paidBy?._id ?? expense.paidBy);
    for (const share of expense.shares) {
      const memberId = String(share.member?._id ?? share.member);
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const shareCents = toCents(share.amount, 'Share amount');
        balances.set(payerId, balances.get(payerId) + shareCents);
        balances.set(memberId, balances.get(memberId) - shareCents);
      }
    }
  }

  return memberIds.map((member) => ({
    memberId: String(member),
    balance: balances.get(String(member)) / 100,
  }));
}

module.exports = { CATEGORIES, calculateBalances, calculateShares, toCents };
```

### File 46: server/utils/expenseSplit.test.js

```js
const assert = require('node:assert/strict');
const test = require('node:test');
const AppError = require('./AppError');
const { calculateBalances, calculateShares } = require('./expenseSplit');

const memberIds = ['arun', 'bala', 'charan', 'david'];

test('equal split distributes remainder cents and exactly adds up', () => {
  const shares = calculateShares({ amount: 10, memberIds: ['a', 'b', 'c'] });
  assert.deepEqual(shares, [
    { member: 'a', amount: 3.34 },
    { member: 'b', amount: 3.33 },
    { member: 'c', amount: 3.33 },
  ]);
  assert.deepEqual(calculateShares({ amount: 0.29, memberIds: ['a'] }), [
    { member: 'a', amount: 0.29 },
  ]);
  assert.throws(() => calculateShares({ amount: 0.291, memberIds: ['a'] }), AppError);
  assert.throws(() => calculateShares({ amount: Number.MAX_SAFE_INTEGER, memberIds: ['a'] }), AppError);
})

test('four members sharing a 4000 expense produces correct net balances', () => {
  const shares = calculateShares({ amount: 4000, memberIds }).map((share) => ({
    ...share,
    paid: share.member === 'arun',
  }));
  const balances = calculateBalances(memberIds, [
    { amount: 4000, paidBy: 'arun', shares },
  ]);
  assert.deepEqual(balances.map(({ balance }) => balance), [3000, -1000, -1000, -1000]);
})

test('marking a member share paid clears both sides of that debt', () => {
  const shares = calculateShares({ amount: 4000, memberIds }).map((share) => ({
    ...share,
    paid: share.member === 'arun' || share.member === 'bala',
  }));
  const balances = calculateBalances(memberIds, [
    { amount: 4000, paidBy: 'arun', shares },
  ]);
  assert.deepEqual(balances.map(({ balance }) => balance), [2000, 0, -1000, -1000]);
})

test('unequal split must reconcile and include each room member once', () => {
  const shares = calculateShares({
    amount: 100,
    splitType: 'unequal',
    memberIds: ['a', 'b'],
    shares: [{ memberId: 'a', amount: 25 }, { memberId: 'b', amount: 75 }],
  });
  assert.deepEqual(shares, [{ member: 'a', amount: 25 }, { member: 'b', amount: 75 }]);
  assert.throws(() => calculateShares({
    amount: 100,
    splitType: 'unequal',
    memberIds: ['a', 'b'],
    shares: [{ memberId: 'a', amount: 25 }, { memberId: 'b', amount: 70 }],
  }), AppError);
  assert.throws(() => calculateShares({
    amount: 100,
    splitType: 'unequal',
    memberIds: ['a', 'b'],
    shares: [{ memberId: 'a', amount: '' }, { memberId: 'b', amount: 100 }],
  }), AppError);
})
```

### File 47: server/utils/roomEvents.js

```js
const Activity = require('../models/Activity');

function roomChannel(roomId) {
  return `room:${roomId}`;
}

function userChannel(userId) {
  return `user:${userId}`;
}

async function createActivity({ roomId, actorId, type, message, expenseId, metadata = {} }) {
  const activity = await Activity.create({
    room: roomId,
    actor: actorId,
    type,
    message,
    expenseId,
    metadata,
  });
  await activity.populate('actor', 'name');
  return {
    id: activity._id.toString(),
    roomId: activity.room.toString(),
    actor: {
      id: activity.actor._id.toString(),
      name: activity.actor.name,
    },
    type: activity.type,
    message: activity.message,
    expenseId: activity.expenseId?.toString() ?? null,
    metadata: activity.metadata,
    createdAt: activity.createdAt,
  };
}

function publishActivity(io, activity, invitedUserIds = []) {
  if (!io) return;
  io.to(roomChannel(activity.roomId)).emit('activity:new', activity);
  invitedUserIds.forEach((userId) => {
    io.to(userChannel(userId)).emit('room:invitation', {
      roomId: activity.roomId,
      roomName: activity.metadata.roomName,
      message: activity.message,
    });
  });
}

function publishRoomEvent(io, roomId, event, payload) {
  if (io) io.to(roomChannel(roomId)).emit(event, { roomId, ...payload });
}

module.exports = {
  createActivity,
  publishActivity,
  publishRoomEvent,
  roomChannel,
  userChannel,
};
```

## Output
The following screenshot shows the actual SmartRoom realtime experiment interface running locally.

![Realtime SmartRoom interface](Output/01-realtime-smartroom-interface.png)

Multi-client live-update and real-time presence evidence requires two configured browser sessions connected to a running MongoDB-backed Socket.IO backend.

## Result
SmartRoom was extended with JWT-authenticated Socket.IO connections, membership-checked room channels, and real-time notifications for room activity and presence.

## Date of Submission
20/12/2026
