ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_select_leads"
ON leads FOR SELECT
USING (
    auth.jwt() ->> 'role' = 'admin' OR owner_id = auth.uid() OR
    EXISTS (
        SELECT 1
        FROM user_teams ut
        WHERE ut.user_id = auth.uid()
        AND ut.team_id IN (
            SELECT team_id
            FROM user_teams
            WHERE user_id = leads.owner_id
        )
    )
);

CREATE POLICY "allow_insert_leads"
ON leads FOR INSERT
WITH CHECK (
    auth.jwt() ->> 'role' = 'admin' OR owner_id = auth.uid()
);
