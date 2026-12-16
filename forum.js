module.exports = {};
app.initializers.add('smartteachcn/forum-tools', () => {
  const { extend, override } = flarum.reg.get('core', 'common/extend');
  const zh = document.documentElement.lang.startsWith('zh');
  extend('flarum/forum/components/CommentPost', 'headerItems', function (items) {
    const post = this.attrs.post;
    if (post.number()) items.add('floor', m('a.Post-floor', { href: app.route.post(post) }, zh ? `${post.number()} 楼` : `#${post.number()}`), -20);
  });

  extend('flarum/common/components/SearchModal', 'oncreate', function () {
    this.element.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      event.stopPropagation();
      this.hide();
    }, true);
  });

  extend('flarum/common/components/TextEditor', 'controlItems', function (items) {
    if (!this.attrs.composer || this.loading) return;
    const title = zh ? '分栏预览' : 'Split preview';
    items.add('splitPreview', m('button.Button.Button--icon.SplitPreview-toggle', {
      type: 'button', title, 'aria-label': title, 'aria-pressed': !!this.splitPreview,
      onmousedown: e => e.preventDefault(),
      onclick: () => { this.splitPreview = !this.splitPreview; },
    }, m('i.fas.fa-columns', {'aria-hidden': true})), -1);
  });
  extend('flarum/common/components/TextEditor', 'view', function (vnode) {
    if (!this.splitPreview || this.loading || !this.attrs.composer) return;
    const Preview = flarum.reg.get('core', 'forum/components/ComposerPostPreview');
    vnode.attrs.className += ' TextEditor--split';
    vnode.children.push(m(Preview, { composer: this.attrs.composer, className: 'SplitPreview Post-body' }));
  });

  // Keep reputation for voting and rankings. The profile balance comes from Money.
  extend('flarum/forum/components/UserCard', 'infoItems', function (items) {
    if (this.attrs.className?.split(' ').includes('UserHero') && items.has('points')) items.remove('points');
  });

  // Twemoji 16.0.1 graphics, Twitter and contributors, CC BY 4.0 (unmodified).
  // https://github.com/jdecked/twemoji/tree/v16.0.1 · https://creativecommons.org/licenses/by/4.0/
  if (flarum.extensions['fof-reactions']) {
    const emoji = flarum.reg.get('fof-reactions', 'common/util/emoji');
    const local = new Set(['1f44d', '1f44e', '1f606', '1f615', '2764', '1f389', '1f630']);
    const Reaction = flarum.reg.get('fof-reactions', 'common/components/ReactionComponent');
    extend(Reaction.prototype, 'view', function (node) {
      if (node.tag !== 'img') return;
      const {uc} = emoji(this.attrs.reaction.identifier());
      const code = uc?.codePointAt(0).toString(16);
      if (local.has(code) && Array.from(uc).length === 1) {
        node.attrs.src = `${app.forum.attribute('assetsBaseUrl')}/extensions/smartteachcn-forum-tools/reactions/${code}.png`;
      }
    });
  }

  const oldModes = ['auto', 'light', 'dark'];
  const deviceKey = () => app.forum.attribute('baseUrl') + '.colorScheme';
  const byDevice = () => !app.session.user || app.session.user.preferences()?.fofNightMode_perDevice;
  function readDevice() {
    try {
      const value = localStorage.getItem(deviceKey()) || sessionStorage.getItem('colorScheme');
      if (['light','dark','auto','light-hc','dark-hc'].includes(value)) return value;
      const cookie = document.cookie.match(/(?:^|;\s*)flarum_nightmode=([012])(?:;|$)/);
      if (cookie) {
        const mode = oldModes[cookie[1]];
        localStorage.setItem(deviceKey(), mode);
        return mode;
      }
    } catch { /* Storage can be unavailable. Keep the core choice. */ }
  }
  // Keep all mount hooks on the same prototype. An instance wrapper shadows
  // later prototype extensions (notably Modern Footer).
  extend(app.constructor.prototype, 'mount', () => {
    if (!app.allowUserColorScheme || !byDevice()) return;
    const mode = readDevice() || oldModes[app.forum.attribute('legacyThemeDefault')];
    if (mode) app.setColorScheme(mode);
    app.watchSystemColorSchemePreference(() => {
      const choice = readDevice();
      if (choice && byDevice()) app.setColorScheme(choice);
    });
  });
  extend('flarum/forum/components/SettingsPage', 'deviceItems', function (items) {
    const user = this.user;
    if (!app.allowUserColorScheme || user !== app.session.user) return;
    items.add('deviceTheme', m('label', [m('input', {
      type: 'checkbox', checked: byDevice(), onchange: async event => {
        const enabled = event.target.checked;
        await user.savePreferences({fofNightMode_perDevice: enabled});
        app.setColorScheme(enabled ? readDevice() || 'auto' : user.preferences().colorScheme);
        m.redraw();
      },
    }), zh ? ' 单独保存此设备的主题' : ' Use a separate theme on this device']));
  });
  override('flarum/common/models/User', 'savePreferences', function (original, changes) {
    if (this !== app.session.user || !byDevice() || !changes.colorScheme) return original(changes);
    const {colorScheme, ...other} = changes;
    try { localStorage.setItem(deviceKey(), colorScheme); } catch { /* Current tab only. */ }
    return Object.keys(other).length ? original(other) : Promise.resolve(this);
  });
  override('flarum/forum/components/ThemeSwitcher', 'select', function (original, mode) {
    if (!byDevice()) return original(mode);
    app.setColorScheme(mode);
    try { localStorage.setItem(deviceKey(), mode); } catch { /* In-memory selection still works. */ }
    m.redraw();
  });
}, -100);
