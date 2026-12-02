module('sources', {
  "group": "Deploy",
  "docs": [
    "fwd",
    "hec",
    "tsC"
  ],
  "plain": "An installed instance receives nothing until someone sends it data. Here you change the senders so they point at it.",
  "words": "<code>outputs.conf</code> is the forwarder file that says where to send data. A <b>token</b> is a secret string that proves an HTTP sender is allowed in. A <b>load balancer</b> spreads traffic across several servers.",
  "learned": [
    "You can repoint a forwarder",
    "You can send a test event over HTTP",
    "You can check that the network path is open"
  ]
}, add => {
const src=add('sources','Get data in',`<h1>Point your data at the edge</h1><p class="lead">Type your hosts and copy a starting configuration. The UI under Actions → Configure data sources gives the authoritative version.</p>
 <div class="card"><label>Instance hosts, comma separated<input type="text" id="hosts" value="ep1.example.com, ep2.example.com"></label><div class="row"><label><input type="checkbox" id="ack"> Indexer acknowledgment (useACK)</label></div></div>
 <h2>Splunk forwarders</h2><p>Put this in <code>$SPLUNK_HOME/etc/apps/100_edgeprocessor/local/outputs.conf</code> and restart the forwarder.</p><div id="outc"></div><p id="acknote"></p>
 <h2>HTTP Event Collector</h2><div id="hecc"></div><ul><li>Endpoints: <code>services/collector</code> and <code>services/collector/raw</code>. Metrics are rejected.</li><li>Edge Processor tokens are separate from Splunk platform HEC tokens. Adding one turns authentication on.</li><li>Turn off indexer acknowledgment on a HEC token you reuse here. Use sticky sessions on a load balancer.</li></ul>
 <h2>Syslog</h2><p>Enable the syslog input and choose a port, protocol, RFC, source and sourcetype. Prefer TCP: UDP gives no delivery guarantee. Non-root instances cannot bind ports below 1024, so listen high or redirect:</p>${code('sudo iptables -t nat -A PREROUTING -p udp --dport 514 -j REDIRECT --to-port 10514')}
 <h2>Test the path</h2>${code('# from the sender\necho "hello world" | nc -v <edge_processor_host> <port>\n# on the forwarder\nsplunk list forward-server')}`);
const gen=()=>{const h=$('#hosts',src).value.split(',').map(x=>x.trim()).filter(Boolean),a=$('#ack',src).checked,list=h.length?h:['<edge_processor_host>'];
 $('#outc',src).innerHTML=code(`[tcpout]\ndefaultGroup=edge-processor\n\n[tcpout:edge-processor]\nserver=${list.map(x=>x+':9997').join(', ')}${a?'\nuseACK=true':''}`);
 $('#acknote',src).innerHTML=a?'<span class="warn">Also turn on ACK on each S2S destination. Expect more queue memory use and possible duplicates after retransmits. Check that your version supports this.</span>':'';
 $('#hecc',src).innerHTML=code(`curl "http://${list[0]}:8088/services/collector" -H "Authorization: Splunk <token>" \\\n  -d '{"event": "Hello, world!", "sourcetype": "manual", "host": "host_1"}'`)};src.addEventListener('input',gen);gen();
});
