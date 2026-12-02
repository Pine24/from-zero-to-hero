module('setup', {
  "group": "Deploy",
  "docs": [
    "ftC",
    "ftE",
    "cpE"
  ],
  "plain": "This is the one-time wiring between Splunk and the Edge Processor service. You do it once, then never again unless permissions or indexes change.",
  "words": "A <b>tenant</b> is your own space in the Splunk Cloud service. A <b>service account</b> is a user made for a program rather than a person. A <b>capability</b> is a single permission in Splunk.",
  "learned": [
    "You know who needs to do this and with which permission",
    "You know the order of the steps",
    "You know how to tell that it worked"
  ]
}, add => {
const fs=add('setup','First-time setup',`<h1>First-time setup of the control plane</h1><p class="lead">A one-time job for the first administrator. Switch platform on the left to see the other path.</p>
 <div class="t-cloud card" id="sc"></div><div class="t-ent card" id="se"></div>
 <div class="callout"><b>Next:</b> add an Edge Processor and install an instance.</div>`);
stepper($('#sc',fs),[
 ['Create a role for the service account','Settings → Users and authentication → Roles. Clone the default user role (for example <code>scp_user</code>). Include all internal indexes. Add <code>list_search_head_clustering</code> if you use search head clustering. Set role search job limit 300, user search job limit 200, disk space limit 10000.'],
 ['Create the service account','Settings → Users and authentication → Users → New User. Give it the new role, remove the default role and clear "Require password change on first login". Watch password expiry: it can lock the account.'],
 ['Connect the tenant','Settings → Data Management → Data Management processing, then System connections → New → Platform connection. The name is fixed as <code>scpbridge</code>. Host name is your deployment URL without https://. Management port defaults to 8089.'],
 ['Download forwarder credentials','Apps → Universal Forwarder → Download Universal Forwarder Credentials. You get <code>splunkclouduf.spl</code>.'],
 ['Finish in Edge Processors','Edge Processors page → First-time setup. Upload <code>splunkclouduf.spl</code> and save. This creates <code>default_splunk_cloud_destination</code>.'],
 ['Remember to refresh','After changing the role or adding indexes, use the Refresh icon on the <code>scpbridge</code> connection, or the tenant will not see them.']]);
stepper($('#se',fs),[
 ['Prepare the control plane host','Splunk Enterprise 10.0.0 or later, dedicated host recommended, running as non-root. Not on a search head cluster.'],
 ['Check your capability','Settings → Users and authentication → Users → your user → View Capabilities. You need <code>admin_all_objects</code>.'],
 ['Open Data Management','Apps → Data Management. On the First-time setup page, enable Edge Processor.'],
 ['Telemetry indexer (optional)','Enter <code>host:port</code> under Default Telemetry Indexer, or accept the one detected from outputs.conf.'],
 ['REST API origin','Set Splunk REST API Origin to <code>https://&lt;hostname&gt;:8089</code>. Instances use this to reach the control plane.'],
 ['Save and restart','Save writes .conf settings. Restart Splunk, sign in with the same admin and reopen Data Management. "No Edge Processors to display" means success.']]);
});
