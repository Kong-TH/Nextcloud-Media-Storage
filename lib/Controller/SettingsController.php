<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
declare(strict_types=1);

namespace OCA\MediaStorage\Controller;

use OCA\MediaStorage\Exception\MediaException;
use OCA\MediaStorage\Service\ApiTokenService;
use OCA\MediaStorage\Service\VirtualFileSystemService;
use OCP\AppFramework\Controller;
use OCP\AppFramework\Http\Attribute\NoAdminRequired;
use OCP\AppFramework\Http\JSONResponse;
use OCP\IConfig;
use OCP\IGroupManager;
use OCP\IRequest;
use OCP\IUserSession;
use OCP\PreConditionNotMetException;

final class SettingsController extends Controller {
    private const PALETTES = ['green', 'gray', 'cyan', 'purple', 'blue', 'yellow', 'red'];

    private const DEFAULTS = [
        'language' => 'en', 'accent_palette' => 'green', 'starting_bucket' => '', 'page_size' => 25,
        'default_sort' => 'name', 'show_thumbnails' => true,
    ];

    public function __construct(
        IRequest $request, private IUserSession $session, private IGroupManager $groups,
        private IConfig $config, private VirtualFileSystemService $vfs, private ApiTokenService $tokens,
    ) {
        parent::__construct('mediastorage', $request);
    }

    private function owner(): string {
        return $this->session->getUser()?->getUID() ?? throw new MediaException('Authentication required.', 401);
    }

    private function respond(callable $action): JSONResponse {
        try {
            return new JSONResponse($action(), 200, ['Cache-Control' => 'no-store']);
        } catch (MediaException $e) {
            return new JSONResponse(['error' => $e->getMessage()], $e->status, ['Cache-Control' => 'no-store']);
        }
    }

    private function preferences(string $stored): array {
        $decoded = json_decode($stored, true);
        return array_replace(self::DEFAULTS, array_intersect_key(is_array($decoded) ? $decoded : [], self::DEFAULTS));
    }

    #[NoAdminRequired]
    public function index(): JSONResponse {
        return $this->respond(function () {
            $owner = $this->owner();
            $stored = $this->config->getUserValue($owner, 'mediastorage', 'preferences', '{}');
            $admin = $this->groups->isAdmin($owner);
            return [
                'preferences' => $this->preferences($stored),
                'token_policy' => $admin ? $this->tokens->settingsPolicy() : null,
            ];
        });
    }

    #[NoAdminRequired]
    public function update(array $preferences): JSONResponse {
        return $this->respond(function () use ($preferences) {
            $owner = $this->owner();
            $stored = $this->config->getUserValue($owner, 'mediastorage', 'preferences', '');
            $values = array_replace($this->preferences($stored), $preferences);
            if (!$preferences || array_diff_key($preferences, self::DEFAULTS)
                || !in_array($values['accent_palette'], self::PALETTES, true)
                || !in_array($values['language'], ['en', 'th'], true)
                || !in_array($values['default_sort'], ['name', 'type'], true)
                || !in_array($values['page_size'], [25, 50, 100], true)
                || !is_bool($values['show_thumbnails'])
                || !is_string($values['starting_bucket'])) {
                throw new MediaException('Invalid preferences.');
            }
            if (array_key_exists('starting_bucket', $preferences) && $values['starting_bucket'] !== '') {
                $bucket = $this->vfs->show($owner, $values['starting_bucket']);
                if (!in_array($bucket['node_type'], ['root', 'bucket'], true)) {
                    throw new MediaException('Choose an available bucket.');
                }
            }
            try {
                $this->config->setUserValue($owner, 'mediastorage', 'preferences', json_encode($values, JSON_THROW_ON_ERROR), $stored);
            } catch (PreConditionNotMetException) {
                throw new MediaException('Settings changed in another session. Reload and try again.', 409);
            }
            $saved = $this->preferences($this->config->getUserValue($owner, 'mediastorage', 'preferences', ''));
            if (array_diff_assoc($values, $saved)) {
                throw new MediaException('Settings changed in another session. Reload and try again.', 409);
            }
            return ['preferences' => $saved];
        });
    }

    public function updatePolicy(array $policy): JSONResponse {
        return $this->respond(function () use ($policy) {
            if (!$this->groups->isAdmin($this->owner())) {
                throw new MediaException('Administrator access required.', 403);
            }
            return ['token_policy' => $this->tokens->saveSettingsPolicy($policy)];
        });
    }
}
