<?php
use Illuminate\Database\Schema\Builder;

// Leave legacy keys intact. Explicit Core settings and per-device choices always win.
return ['up' => static function (Builder $schema) {
    $db = $schema->getConnection();
    $db->table('users')->whereNotNull('preferences')->select('id','preferences')->chunkById(200, function ($rows) use ($db) {
        foreach ($rows as $row) {
            $prefs = json_decode($row->preferences, false, flags: JSON_THROW_ON_ERROR);
            $mode = $prefs->fofNightMode ?? null;
            if (!is_object($prefs) || property_exists($prefs, 'colorScheme') || !empty($prefs->fofNightMode_perDevice)
                || !in_array($mode, [0,1,2,'0','1','2'], true)) { continue; }
            $db->table('users')->where('id', $row->id)->whereNull('preferences->colorScheme')
                ->update(['preferences->colorScheme' => ['auto','light','dark'][$mode]]);
        }
    });
}];
