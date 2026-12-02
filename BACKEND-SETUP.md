# Iron Crest enquiry backend

The homepage quote form and the contact form save enquiries to one private Google Sheet. Resend email notifications continue to work if configured.

## Prepare Google Sheets

1. In a Google Cloud project, enable the [Google Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com). Create a dedicated [service account](https://console.cloud.google.com/iam-admin/serviceaccounts) and a JSON key if the organization permits service account keys. The service account needs access to the individual spreadsheet.
2. Create a Google spreadsheet named `Iron Crest Website Enquiries` with general access set to `Restricted`. Rename its first tab `Enquiries`. Paste the following row into cell A1.

```tsv
Reference	Received (UTC)	Name	Company	Email	Phone	Type	Interest	Project details	Status
```

3. Share the sheet with the service account email as `Editor`. The spreadsheet ID is the part of the sheet URL between `/d/` and `/edit`.

## Configure the existing Vercel project

Open the Iron Crest project used by `excavators-five.vercel.app`. Add these values under [Settings → Environment Variables](https://vercel.com/docs/environment-variables) for `Production`.

| Variable | Value |
| --- | --- |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | The new spreadsheet ID |
| `GOOGLE_SHEETS_CREDENTIALS` | The full service account JSON, saved as sensitive |
| `GOOGLE_SHEETS_TAB` | `Enquiries`, or omit this variable to use the default |

Keep the key in Vercel's server environment. Existing `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `ENQUIRY_TO_EMAIL` remain the optional notification configuration.

Deploy the backend commit from the project’s configured production branch. Environment variable changes apply to subsequent deployments. Submit a clearly labeled test enquiry after deployment and verify a `New` row appears in the private Sheet. If Resend is configured, the configured recipient also receives a notification for that test.

## Local verification

```cmd
npm run test:api
npm run build
```
