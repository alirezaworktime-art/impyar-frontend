/* ready: run the load-time work every script queued with __onReady, in queue order (= script order), after the last script has loaded */
(function(){const q=__ready;__ready=null;for(const f of q){try{f()}catch(e){setTimeout(()=>{throw e})}}})();
