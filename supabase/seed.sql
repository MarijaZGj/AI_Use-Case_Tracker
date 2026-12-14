-- Sample data: 13 use cases, as entered in the app.
-- Run in the Supabase SQL editor after the migrations, with at least one account signed up.
-- Each entry goes to the account with the same full name; if there is none, to the oldest employee.
-- Running it again adds nothing.

insert into public.use_cases
  (user_id, department_id, title, problem, ai_tool, hours_saved_per_week, status, manager_comment, created_at, approved_at, delete_requested_at)
select
  coalesce(
    (select p.id from public.profiles p where p.full_name = s.author order by p.created_at limit 1),
    (select p.id from public.profiles p order by (p.role = 'employee') desc, p.created_at limit 1)
  ),
  d.id,
  s.title, s.problem, s.ai_tool, s.hours_saved_per_week, s.status, s.manager_comment, s.created_at, s.approved_at, s.delete_requested_at
from (values
  ('Test EmployeeD', 'Finance', 'Excel templates', 'Creation of excel templates for calculation', 'Claude', 10.5::numeric, 'In use', 'odlichno', '2026-12-13T23:59:08.996947+00:00'::timestamptz, '2026-12-14T01:46:16.215634+00:00'::timestamptz, null::timestamptz),
  ('Test EmployeeC', 'Finance', 'Example 1', '500 characters is roughly 75–100 words (including spaces) or about 3–9 sentences.
• Word count (with spaces): Usually around 70–125 words, depending on average word length and punctuation.
• Word count (without spaces): Roughly 80–170 words.
• Page length: Around 0.2 single-spaced pages or 0.3–0.4 double-spaced pages (based on ~250–500 words per page).
• Real-world examples: About one short paragraph, a Threads post or Pinterest description (both max out at 500 characters), or roughly 1.5–2 X (Twitter) posts.
You can check exact counts with a tool like the Characters to Words Calculator or Letter Count.
Are you trying to fit text into a character limit or estimate the length of a draft? Let me know if you want to paste your text to check the exact count or draft something around 500 characters.', 'Copilot', 3, 'Testing', null, '2026-12-14T00:28:51.648154+00:00', '2026-12-14T00:29:58.4316+00:00', null),
  ('employee.a', 'IT', 'Example A2', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Gemini', 5, 'In use', 'super, extra', '2026-12-14T01:12:45.456095+00:00', '2026-12-14T01:24:32.647859+00:00', null),
  ('employee.b', 'HR', 'Example B1', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'ChatGPT', 3.5, 'Idea', null, '2026-12-14T01:13:38.620532+00:00', null, null),
  ('employee.b', 'HR', 'Example B2', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Gemini', 25, 'In use', null, '2026-12-14T01:14:04.182368+00:00', '2026-12-14T01:46:00.42334+00:00', null),
  ('Test EmployeeC', 'IT', 'Example C1', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Copilot', 25, 'Idea', null, '2026-12-14T01:14:49.93915+00:00', null, null),
  ('Test EmployeeC', 'IT', 'Example C2', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Gemini', 8, 'In use', null, '2026-12-14T01:15:07.754083+00:00', '2026-12-14T01:45:27.628577+00:00', null),
  ('Test EmployeeC', 'IT', 'Example C3', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Claude', 6, 'In use', null, '2026-12-14T01:15:25.998526+00:00', '2026-12-14T01:45:21.334885+00:00', null),
  ('Test EmployeeD', 'Marketing', 'Example D1', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Claude', 3, 'In use', null, '2026-12-14T01:16:04.755602+00:00', '2026-12-14T01:45:29.557167+00:00', null),
  ('Test EmployeeD', 'Marketing', 'Example D2', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'ChatGPT', 16, 'Testing', 'we need to test more', '2026-12-14T01:16:20.437484+00:00', '2026-12-14T01:42:59.099922+00:00', null),
  ('Test Employee E', 'Sales', 'Example E3', 'HPLC retention time prediction databases combine experimental retention datasets with machine learning or physical models to estimate when compounds elute across chromatographic setups. The main bottleneck is transferring predictions between different columns, gradients, and instruments rather than model size alone.

Key Datasets and Databases

• METLIN SMRT (Small Molecule Retention Time): One of the largest public retention datasets (~80,000 small molecules) measured on a single reversed-phase LC system. Great for training baseline models on that specific system, but accuracy drops when switching columns or gradients.
• MCMRT: Contains 10,073 experimental retention times across 343 molecules and 30 chromatographic methods, often used with calibration/projection methods to adapt across setups.
• RT-Pred Database: Offers searchable pre-calculated retention times (around 13 million entries) and supports custom chromatographic method modeling from SMILES inputs via RT Pred.', 'ChatGPT', 3.5, 'In use', 'bravo', '2026-12-14T01:20:53.040746+00:00', '2026-12-14T01:21:59.369976+00:00', null),
  ('Test Employee E', 'Sales', 'Example E3', 'HPLC retention time prediction databases combine experimental retention datasets with machine learning or physical models to estimate when compounds elute across chromatographic setups. The main bottleneck is transferring predictions between different columns, gradients, and instruments rather than model size alone.

Key Datasets and Databases

• METLIN SMRT (Small Molecule Retention Time): One of the largest public retention datasets (~80,000 small molecules) measured on a single reversed-phase LC system. Great for training baseline models on that specific system, but accuracy drops when switching columns or gradients.
• MCMRT: Contains 10,073 experimental retention times across 343 molecules and 30 chromatographic methods, often used with calibration/projection methods to adapt across setups.
• RT-Pred Database: Offers searchable pre-calculated retention times (around 13 million entries) and supports custom chromatographic method modeling from SMILES inputs via RT Pred.', 'ChatGPT', 12, 'In use', null, '2026-12-14T01:22:41.19356+00:00', '2026-12-14T02:10:28.584587+00:00', null),
  ('Test EmployeeD', 'Marketing', 'Example D4', 'Databases
Historic document published prior to January 20, 2025

UNICEF: Maternal Mortality Rates By Country (World Map)
HRSA Maternal and Infant Health Mapping Tool
USA Today: Deadly Deliveries News and Data Collection Series Hub
Nulliparous Pregnancy Outcomes Study: Monitoring Mothers-to-Be (nuMoM2b)
Page Last Updated on April 24, 2023', 'Copilot', 35, 'In use', 'fantastichno', '2026-12-14T02:13:23.310155+00:00', '2026-12-14T02:13:40.618389+00:00', null)
) as s (author, department, title, problem, ai_tool, hours_saved_per_week, status, manager_comment, created_at, approved_at, delete_requested_at)
join public.departments d on d.name = s.department
where not exists (select 1 from public.use_cases u where u.created_at = s.created_at);
