# Forum Tools

Adds mobile navigation, split preview, stable post numbers and theme preference handling. Verify the drawer, composer preview and account theme after refresh. The seven unmodified PNG graphics in `assets/reactions` are [Twemoji 16.0.1](https://github.com/jdecked/twemoji/tree/v16.0.1/assets/72x72) by Twitter and contributors, licensed separately under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

`smartteachcn/flarum-forum-tools` · `0.1.0` · extension ID `smartteachcn-forum-tools`

Requires Flarum `^2.0.2` and PHP `^8.3` through Core. Development baseline is Core 2.0.2 and PHP 8.5.

## Install from source

Use a disposable Flarum installation first. Back up the database and assets before enabling. From the forum root, place the checkout in a sibling directory and select a reviewed commit. Keep the checkout available to Composer.

```sh
git clone --branch main https://github.com/SmartTeachCN/flarum-forum-tools.git ../flarum-forum-tools
read -r -p "Reviewed commit SHA " revision
git -C ../flarum-forum-tools checkout --detach "${revision:?}"
composer config repositories.flarum-forum-tools path ../flarum-forum-tools
composer require "smartteachcn/flarum-forum-tools:0.1.0"
php flarum extension:enable smartteachcn-forum-tools
php flarum migrate -n
php flarum cache:clear
```

## Development and checks

Run `composer validate --no-check-publish` and `git ls-files -z '*.php' | xargs -0 -n 1 php -l` in the checkout. The extension uses its source files directly. No Node build is required.

Before publishing, repeat the functional checks above in a fresh forum and record the exact commit and dependency lock. This development checkout carries no stable release designation.

### Staging checks for user cards

Use the full Staging extension set with the Follow Users profile button enabled. Choose an author with a post and a short bio containing a long URL. Check both light and dark themes at desktop, tablet and phone widths. Repeat as a member who can follow, a member who cannot, the author and a guest. Only eligible viewers should see Follow.

- **STCN-24 — Profile header.** Open the author's posts page. On desktop and tablet, check that Follow sits 10px below the avatar and the details fill the right column. Hiding Follow should leave no empty row. On phones, check the single column and centered button.
- **STCN-39 — Post avatar preview.** On devices that support previews, click the post avatar and leave the pointer over it. Check the floating card separately. Its width and padding should stay unchanged, the bio should wrap without unexpected scrolling, and the details should remain beside the avatar on wider screens. Open and dismiss the follow options, then leave and reopen the card.

## License

[MIT](LICENSE.md). Retain all applicable third-party notices.
