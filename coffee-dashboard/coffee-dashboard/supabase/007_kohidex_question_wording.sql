-- Editorial correction, preserving question IDs, answers and rewards.
update kohidex_private.mission_templates
set questions=replace(replace(questions::text,'presse française','cafetière à piston'),'Presse française','Cafetière à piston')::jsonb
where questions::text ilike '%presse française%';
