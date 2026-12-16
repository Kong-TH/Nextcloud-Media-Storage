# Media Storage user guide

Organize images and videos into virtual buckets and folders in Nextcloud. Each media reference points to an original file. You can organize the same photo into several collections while keeping one original.

## Browse buckets and folders

Open **Media Storage** from the Nextcloud app menu and select **Library** in the sidebar. On a small screen, open the navigation menu first. Select a folder to browse its contents, use the breadcrumb to go back up, or search by name within the current folder.

Use **+** beside **Buckets** to create a separate collection. Within a bucket, choose **Add → New folder** to group related media. The pencil beside a bucket opens its settings. **Clear contents** removes all its virtual folders and references. **Remove bucket** also removes the bucket itself. The default Library can be renamed or cleared.

## Add existing files or upload new media

- **From Nextcloud Files:** Open the destination in Media Storage, choose **Add → Add from Nextcloud**, and select files or folders. For a folder named `Demo Album`, choose **Keep folder** to create `/Demo Album/photo.jpg`. Choose **Import contents here** to place `photo.jpg` directly in the destination. Nested folders keep their structure. Review the destination paths before confirming.
- **From your device:** Choose **Add → Upload media**, select an image or video, confirm its display name, and complete the upload. The app stores the original under `Media Storage/YYYY-MM-DD/` in Nextcloud Files. Use **Open folder in Nextcloud** in the completion message to find it again.

## Add media to several folders

This workflow is available in the 0.13.0 candidate.

![Add from Nextcloud showing Documents and Photos checked, with actions to use the current folder or the selected folders](../../assets/screenshot/multi-folder-destinations.png)

1. In the Media Storage object list, tick the virtual folders you want to use as destinations. Open **Add** in the selection toolbar and choose **Upload media** to pick a file from your device or **Add from Nextcloud** to pick existing files and folders.
2. The destination picker opens with every listed folder checked. Untick individual rows to narrow the selection. The control above the list clears or selects all folders. The count below the list shows how many are checked.
3. Choose **Use selected folders** to continue with the checked folders, **Use current folder** to add media where you are browsing, or **Cancel** to close the picker. If you clear every checkbox, **Use selected folders** is disabled and **Use current folder** remains available.
4. Choose your source media and complete the task. For folders imported from Nextcloud Files, **Keep folder** and **Import contents here** apply to every destination. Review the destination paths before confirming.

An upload stores one original under `Media Storage/YYYY-MM-DD/` in your Nextcloud Files and adds a reference in each chosen virtual folder. **Open folder in Nextcloud** takes you to the original's containing folder. An import from Nextcloud Files references existing originals. A task can create up to 1,000 references across all destinations.

If an operation stops partway through, the saved references remain. Use the retry action in the open dialog to continue. Once the upload is confirmed, retrying the remaining references does not upload the original again. Closing or reloading ends the task and clears its retry state.

## Inspect, move or remove a reference

Open the information button beside a media item to preview it and inspect its bucket, virtual path and original file. Choose **Copy virtual path** to get the exact spelling for an API request. If the original is unavailable, use **Rebind** to choose an accessible replacement.

Select rows to show the action toolbar. Use **Move** to change their virtual location, or **Copy** and **Paste** to create independent references. **Rename** and **Move** change the path callers use to open the item. **Remove links** keeps the original in Nextcloud Files.

## Create and manage an API token

1. Open **API tokens → Create token**. Give the token a name that identifies the integration and choose an expiry date.
2. Select the bucket the integration needs, such as **Library**. A bucket token covers its subfolders. Choose **All my buckets and folders** only for an integration that needs account-wide access.
3. Select **media:read** to list and read media. Choose **Save**, then **Copy token** before closing the dialog. The secret is displayed once.
4. To replace an active token, choose **Rotate**, update your client with the new secret and test it. Then choose **Revoke** on the old token to end its access.

## Open an image by its virtual path

For a Library token and a virtual path of `/Demo Album/photo.jpg`, replace the hostname and token in this example. Include every virtual folder, preserve letter case and encode spaces as `%20`. The token selects Library, so the first path segment is `Demo Album`.

```text
https://cloud.example.org/index.php/apps/mediastorage/delivery/v1/Demo%20Album/photo.jpg?key=YOUR_TOKEN
```

Anyone who receives that URL can extract the token. For an image shared with other people, have your backend request a short-lived URL with its bearer token and share the returned URL. See the [path API examples](https://github.com/Kong-TH/Nextcloud-Media-Storage/blob/main/docs/manual/path-api.md#issue-a-browser-url-from-a-path).

## Configure Cloudflare for API reads

If curl receives a Cloudflare **Just a moment…** page, the zone administrator can use the request’s Ray ID in **Security Events** to identify the challenge. For a custom challenge rule, exclude the two reads below from its match condition. For a security feature that supports **Skip**, create a custom rule under **Security rules**, enter the expression below, select **Skip** for the feature identified in the event, and place the exception before the challenging rule. Standard Bot Fight Mode does not support Skip. [Cloudflare Skip documentation](https://developers.cloudflare.com/waf/custom-rules/skip/)

Replace both occurrences of `cloud.example.org` with your hostname. If Nextcloud is installed under a subdirectory, include it in both paths. This expression covers GET requests to the node listing and direct media URLs. Media Storage still checks the token.

```text
(http.host eq "cloud.example.org" and http.request.method eq "GET" and http.request.uri.path eq "/index.php/apps/mediastorage/external/v1/nodes") or (http.host eq "cloud.example.org" and http.request.method eq "GET" and starts_with(http.request.uri.path, "/index.php/apps/mediastorage/delivery/v1/"))
```

Test the listing with a read token stored in the shell variable `MS_TOKEN`:

```bash
curl -sS -H "Authorization: Bearer $MS_TOKEN" \
  "https://cloud.example.org/index.php/apps/mediastorage/external/v1/nodes"
```

A JSON response containing `nodes` confirms the listing reached Media Storage. An empty array means the listing returned no entries. Next, open a known image using its copied virtual path. If Media Storage returns `Media reference not found`, check the selected bucket and every folder in the path.

## Settings

Open **Settings** in Media Storage. **Preferences** selects the app language, starting bucket and accent color. Choose a swatch to preview the color and save to keep it for your account. Open **Object display** for batch size, default sort and thumbnail preferences. Bookmarked locations retain their bucket and sort.

Nextcloud administrators can open **API token policy** to set the secret length and expiry defaults for new tokens. Changes to secret length apply to future issuance and rotation. Existing tokens keep their original secret and expiration.
