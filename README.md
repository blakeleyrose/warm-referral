# Referral desk

An intake screen for matching a caller to legal or community resources. The required parameters during intake are intended to ensure the referral is "warm" and the caller will be directed toward organizations that are in a position to offer real assistance. 

## Run it locally

From this folder:

```bash
npm install
npm run dev
```

Vite prints a local address, usually [http://127.0.0.1:5173](http://127.0.0.1:5173). Open that address in a browser. The page is only on this computer. Stop the command with Ctrl+C and the address stops loading.

## Try a referral

You are the intake worker. The form asks for the issue, borough, language, household size, and monthly income. It does not ask for a name, phone number, or immigration status.

The list stays hidden until those answers are filled. Household size starts at 1. A grant limit rises by $400 for each extra person.

Try wage theft, Brooklyn, English, and a monthly income of 2000. Brooklyn Wage Clinic and Citywide Language Line Legal appear, because both take that issue in Brooklyn and the income is inside their limits. Other groups stay on the page with the first rule that stopped them.

Check Legal services or Community services if you want. That only moves matching groups up or down. It does not remove a group.

Choose Review this referral. Read the summary, then choose Record referral. The page says the referral was recorded and that nothing was emailed. Back returns to the list. Changing an answer closes the summary.

To see a grant stop, change the income to 3001. Brooklyn Wage Clinic drops out, because its limit is $3,000 for one person. Citywide Language Line Legal stays, because its limit is $4,000.

To override a near-miss, choose Override and refer here on an excluded group, then Review override. The summary names the rule you are overriding.
