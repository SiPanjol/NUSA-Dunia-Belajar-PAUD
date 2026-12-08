// Penghubung otomatis google.script.run -> Google Apps Script /exec API (GitHub Pages)
(function() {
  var GAS_EXEC_URL = "https://script.google.com/macros/s/AKfycbx5L4KnxGGeJCL_TSkzkzaEYBrIOhHk49e8BO5PFtyUQeNRhdmvisuvUzk7mNs9Gb8/exec";

  function createRunner(successCb, failureCb) {
    var handlers = {
      onSuccess: successCb || function() {},
      onFailure: failureCb || function(err) { console.error(err); }
    };

    function invoke(action, args) {
      var data = {};
      if (action === "getAudioMp3") {
        data = { text: args[0] };
      } else if (action === "loginTeacher") {
        data = { username: args[0], password: args[1] };
      } else if (action === "listActiveChildProfiles") {
        data = {};
      } else if (action === "loginChildWithPin") {
        data = { childId: args[0], pin: args[1] };
      } else if (action === "addChildProfileForTeacher") {
        data = { sessionToken: args[0], profile: args[1] };
      } else if (action === "listChildProfilesForTeacher") {
        data = { sessionToken: args[0] };
      } else if (action === "updateChildProfileForTeacher") {
        data = { sessionToken: args[0], profile: args[1] };
      } else if (action === "revokeAuthSession") {
        data = { sessionToken: args[0] };
      }

      fetch(GAS_EXEC_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: action, data: data })
      })
      .then(function(res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function(json) {
        if (action === "getAudioMp3") {
          handlers.onSuccess(json && json.audio ? json.audio : "");
        } else if (action === "listActiveChildProfiles" || action === "listChildProfilesForTeacher") {
          if (json && json.ok === false) {
            handlers.onFailure(new Error(json.message || "Gagal memuat data"));
          } else {
            handlers.onSuccess((json && json.profiles) || []);
          }
        } else {
          handlers.onSuccess(json);
        }
      })
      .catch(function(err) {
        handlers.onFailure(err);
      });
    }

    return {
      withSuccessHandler: function(fn) {
        return createRunner(fn, handlers.onFailure);
      },
      withFailureHandler: function(fn) {
        return createRunner(handlers.onSuccess, fn);
      },
      getAudioMp3: function() { invoke("getAudioMp3", arguments); },
      loginTeacher: function() { invoke("loginTeacher", arguments); },
      listActiveChildProfiles: function() { invoke("listActiveChildProfiles", arguments); },
      loginChildWithPin: function() { invoke("loginChildWithPin", arguments); },
      addChildProfileForTeacher: function() { invoke("addChildProfileForTeacher", arguments); },
      listChildProfilesForTeacher: function() { invoke("listChildProfilesForTeacher", arguments); },
      updateChildProfileForTeacher: function() { invoke("updateChildProfileForTeacher", arguments); },
      revokeAuthSession: function() { invoke("revokeAuthSession", arguments); }
    };
  }

  window.google = window.google || {};
  window.google.script = window.google.script || {};
  window.google.script.run = createRunner();
})();
