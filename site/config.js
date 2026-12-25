// All Aspects CRM connection settings.
// The live address uses the live database. Every other address (staging and previews) uses the staging database,
// so a test copy can never touch real client data.
// These are Publishable keys, which are public by design. Never put a secret key or a password in this file.
(function(){
  var LIVE={url:"https://orlrhlsvsnstbabqwsmg.supabase.co",key:"sb_publishable_5pdVNqVCxpgDuJ_27g2Jjw_6zC-etaH"};
  var STAGING={url:"https://rnzjxndyoshheijjkire.supabase.co",key:"sb_publishable_C1E63G3JkKb78rGU-lD1Og_6I3F62Qo"};
  var host=(typeof location!=="undefined"&&location.hostname||"").toLowerCase();
  var isLive=host==="crm.allaspectslandscape.com.au";
  window.AAL_CONFIG=isLive?LIVE:STAGING;
  window.AAL_ENV=isLive?"live":"staging";
})();
