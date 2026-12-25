import re
core=open('/home/claude/host/server/core.js').read()
core=core.replace('export async function runTick','async function runTick')
core=re.sub(r"\nexport const _test = [^\n]*\n",'\n',core)
head="// @ts-nocheck\n// All Aspects CRM: runs the CRM's automations on the server every minute.\n// Paste this whole file as the code of an Edge Function named crm-tick.\nimport { createClient } from 'npm:@supabase/supabase-js@2';\n\n"
out=head+core.split('\n',3)[3]+open('/home/claude/host/server/handler.ts').read()
import os;os.makedirs('/home/claude/host/server/crm-tick',exist_ok=True)
open('/home/claude/host/server/crm-tick/index.ts','w').write(out);print(len(out),'chars')
