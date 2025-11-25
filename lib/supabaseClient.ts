
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://uonpesgypqspkfcetoyr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvbnBlc2d5cHFzcGtmY2V0b3lyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwODQzMTEsImV4cCI6MjA3OTY2MDMxMX0.c7t5Om1v8EuEnATb0c5yp0K2eU5LA7cWFZurq-YVD5g';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
