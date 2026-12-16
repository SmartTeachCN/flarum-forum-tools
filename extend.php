<?php
use Flarum\Extend;
use Flarum\User\Event\Saving;

return [
    new Extend\Locales(__DIR__.'/locale'),
    (new Extend\Frontend('forum'))->js(__DIR__.'/forum.js')->css(__DIR__.'/forum.less'),
    (new Extend\User())->registerPreference('fofNightMode', 'intval', -1)->registerPreference('fofNightMode_perDevice', 'boolval', false),
    (new Extend\Settings())->serializeToForum('legacyThemeDefault', 'fof-nightmode.default_theme', 'intval'),
    (new Extend\Event())->listen(Saving::class, function (Saving $event) {
        if ($event->user->isDirty('preferences')) {
            // Core filters unregistered keys when reading preferences. Retain them during a theme edit.
            $old = json_decode($event->user->getRawOriginal('preferences') ?? '{}', true, flags: JSON_THROW_ON_ERROR);
            $event->user->preferences = $event->user->preferences + ($old ?? []);
        }
    }),
];
