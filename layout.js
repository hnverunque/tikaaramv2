/* =============================================
   TIKAARAM — SHARED ADMIN LAYOUT BUILDER
   Include this AFTER app.js on admin pages.
============================================= */

function buildAdminShell(activePage) {
  const settings = getSettings();
  const navItems = [
    { id: 'index',    href: 'index.html',    icon: '🏠', label: 'Dashboard' },
    { id: 'scan',     href: 'scan.html',     icon: '📷', label: 'Scan Sheet' },
    { id: 'students', href: 'students.html', icon: '👥', label: 'Students' },
    { id: 'reports',  href: 'reports.html',  icon: '📊', label: 'Reports' },
    { id: 'about',    href: 'about.html',    icon: 'ℹ️',  label: 'About' },
    { id: 'profile',  href: 'profile.html',  icon: '⚙️', label: 'Settings' },
  ];

  const navHTML = navItems.map(item => `
    <a href="${item.href}" class="${item.id === activePage ? 'active' : ''}">
      <span class="nav-icon">${item.icon}</span>
      ${item.label}
    </a>
  `).join('');

  document.getElementById('sidebarNav').innerHTML = navHTML;
  document.getElementById('centerName').textContent = settings.centerName;
}
