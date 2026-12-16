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

## License

[MIT](LICENSE.md). Retain all applicable third-party notices.
