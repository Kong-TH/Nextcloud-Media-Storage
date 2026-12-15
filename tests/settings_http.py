#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Settings authorization, persistence and token compatibility on a disposable server."""
from pathlib import Path

helpers = Path(__file__).with_name('access_http.py').read_text().split('\ntry:\n    for user, password in users:')[0]
exec(compile(helpers, 'access_http.py helpers', 'exec'))

path = '/api/v1/settings'
users = [('ms-settings-' + nonce, secrets.token_urlsafe(30)), ('ms-settings-other-' + nonce, secrets.token_urlsafe(30))]
owner, owner_csrf = login(credentials['username'], credentials['password'])
status, original = api(owner, owner_csrf, 'GET', path)
check(status == 200 and original['token_policy'] is not None, 'Admin can read token policy')
try:
    for user, password in users:
        provision('POST', '', {'userid': user, 'password': password})
        created.append(user)
    first, csrf = login(*users[0])
    second, second_csrf = login(*users[1])
    status, initial = api(first, csrf, 'GET', path)
    check(status == 200 and initial['token_policy'] is None and initial['preferences']['language'] == 'en' and initial['preferences']['accent_palette'] == 'green', 'Account defaults and admin policy visibility')
    status, bucket = api(first, csrf, 'POST', '/api/v1/buckets', {'name': 'Settings test bucket'})
    check(status == 201, 'Create owned starting bucket')
    preferences = {'language': 'th', 'starting_bucket': bucket['id'], 'accent_palette': 'purple'}
    status, saved = api(first, csrf, 'PUT', path, {'preferences': preferences})
    check(status == 200 and saved['preferences']['starting_bucket'] == bucket['id'] and saved['preferences']['accent_palette'] == 'purple', 'Save language, palette and owned bucket')
    display = {'page_size': 50, 'default_sort': 'type', 'show_thumbnails': False}
    check(api(first, csrf, 'PUT', path, {'preferences': display}) == (200, {'preferences': preferences | display}), 'Display save preserves personal preferences')
    again, again_csrf = login(*users[0])
    check(api(again, again_csrf, 'GET', path)[1]['preferences'] == preferences | display, 'Settings persist across sessions')
    check(api(second, second_csrf, 'GET', path)[1]['preferences'] == initial['preferences'], 'Settings are isolated by account')
    check(api(second, second_csrf, 'PUT', path, {'preferences': {'starting_bucket': bucket['id']}})[0] == 404, 'Foreign starting bucket is rejected')
    reset = preferences | display | {'starting_bucket': ''}
    check(api(first, csrf, 'PUT', path, {'preferences': {'starting_bucket': ''}}) == (200, {'preferences': reset}), 'Restore the default starting bucket')
    check(api(again, again_csrf, 'GET', path)[1]['preferences'] == reset, 'Default starting bucket persists across sessions')
    check(api(first, csrf, 'PUT', path, {'preferences': {'page_size': 51}})[0] == 400, 'Unsupported page size is rejected')
    check(api(first, csrf, 'PUT', path, {'preferences': {'accent_palette': 'unsupported'}})[0] == 400, 'Unsupported accent palette is rejected')
    check(api(first, 'invalid', 'PUT', path, {'preferences': {'language': 'en'}})[0] in (403, 412), 'Preference writes require CSRF')
    new_policy = {'secret_length': 16, 'max_lifetime_seconds': 86400, 'suggested_lifetime_seconds': 3600}
    check(api(first, csrf, 'PUT', path + '/token-policy', {'policy': new_policy})[0] == 403, 'Non-admin cannot update token policy')
    check(api(owner, owner_csrf, 'PUT', path + '/token-policy', {'policy': new_policy | {'secret_length': 15}})[0] == 400, 'Reject too short a secret')
    check(api(owner, owner_csrf, 'PUT', path + '/token-policy', {'policy': new_policy | {'suggested_lifetime_seconds': 86401}})[0] == 400, 'Reject suggested expiry above ceiling')

    def issue():
        code, token = api(first, csrf, 'POST', '/api/v1/tokens', {'name':'Settings verification', 'scopes':['media:read'], 'expires_at':int(time.time())+600})
        check(code == 201, 'Issue read token')
        return token

    old = issue()
    check(api(owner, owner_csrf, 'PUT', path + '/token-policy', {'policy': new_policy}) == (200, {'token_policy': new_policy}), 'Save administrator policy')
    new = issue()
    check(len(new['secret'].split('.')[1]) == 16, 'New token follows configured length')
    status, replacement = api(first, csrf, 'POST', '/api/v1/tokens/' + old['token']['id'] + '/rotate')
    check(status == 201 and len(replacement['secret'].split('.')[1]) == 16, 'Rotation follows configured length')
    for credential in (old, new, replacement):
        status, _, _ = request(anonymous, 'GET', prefix + '/external/v1/nodes', headers={'Authorization':'Bearer ' + credential['secret']})
        check(status == 200, 'Both previous and newly issued secrets authorize requests')
    check(api(first, csrf, 'GET', '/api/v1/tokens')[1]['policy']['suggested_lifetime_seconds'] == 3600, 'Token form receives configured suggested expiry')
    print(f'PASS: {passed} settings HTTP checks')
finally:
    api(owner, owner_csrf, 'PUT', path + '/token-policy', {'policy': original['token_policy']})
    for user in reversed(created):
        provision('DELETE', '/' + urllib.parse.quote(user))
