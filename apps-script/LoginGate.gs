/**
 * FlowSpace Login Gate — Optional Google Apps Script Bridge
 * ---------------------------------------------------------
 * Deploy this as a Web App (Execute as: Me, Who has access: Anyone)
 * and set its URL as APPS_SCRIPT_URL in your Vercel Environment Variables.
 * Once connected, you can set your Google Sheet sharing back to "Restricted"
 * so nobody can download the USERS tab directly.
 *
 * Expected USERS tab headers:
 *   UserID | Name | Email | Role | Avatar | TelegramChatId | Password
 * (Optional: add an "Active" column with FALSE/Inactive to disable a user.)
 *
 * Optional Script Properties (Project Settings -> Script Properties):
 *   - SHEET_ID                 (defaults to active spreadsheet)
 *   - ADMIN_EMAIL              (optional emergency admin fallback)
 *   - ADMIN_PASSWORD           (optional; supports "sha256:<hex>" or plaintext)
 *   - APPS_SCRIPT_SHARED_SECRET (optional extra check for Vercel -> GAS calls)
 */

var SESSION_TTL_SECONDS = 6 * 60 * 60; // 6 hours
var USERS_SHEET_NAME = 'USERS';

function getSpreadsheet_() {
  var sheetId = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return sheetId
    ? SpreadsheetApp.openById(sheetId)
    : SpreadsheetApp.getActiveSpreadsheet();
}

function getCache_() {
  return CacheService.getScriptCache();
}

function sha256Hex_(value) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(value || ''),
    Utilities.Charset.UTF_8
  );
  return bytes
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    })
    .join('');
}

function timingSafeEquals_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  var len = Math.max(sa.length, sb.length);
  var diff = sa.length ^ sb.length;
  for (var i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function verifyPassword_(candidate, stored) {
  var cleanStored = String(stored || '').trim();
  if (!candidate || !cleanStored) return false;
  if (cleanStored.toLowerCase().indexOf('sha256:') === 0) {
    var expected = cleanStored.slice(7).trim().toLowerCase();
    return timingSafeEquals_(sha256Hex_(candidate), expected);
  }
  return timingSafeEquals_(String(candidate), cleanStored);
}

function requireAuth_(token) {
  if (!token) throw new Error('Unauthorized: missing session token.');
  var raw = getCache_().get('fs_sess_' + String(token));
  if (!raw) throw new Error('Unauthorized: session expired or invalid.');
  return JSON.parse(raw);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function loginUser(identifier, password) {
  var idNorm = String(identifier || '').trim().toLowerCase();
  if (!idNorm || !password) {
    return { ok: false, error: 'Missing credentials.' };
  }

  var props = PropertiesService.getScriptProperties();
  var adminEmail = String(props.getProperty('ADMIN_EMAIL') || '').trim().toLowerCase();
  var adminPass = String(props.getProperty('ADMIN_PASSWORD') || '');

  var matchedUser = null;

  if (adminEmail && adminPass && idNorm === adminEmail && verifyPassword_(password, adminPass)) {
    matchedUser = {
      userId: 'ADMIN-001',
      name: 'FlowSpace Admin',
      email: props.getProperty('ADMIN_EMAIL'),
      role: 'Admin',
      avatar: '',
      telegramChatId: '',
    };
  } else {
    var sheet = getSpreadsheet_().getSheetByName(USERS_SHEET_NAME);
    if (!sheet) return { ok: false, error: 'USERS tab not found.' };

    var values = sheet.getDataRange().getValues();
    if (values.length < 2) return { ok: false, error: 'No users configured.' };

    var headers = values[0].map(function (h) {
      return String(h || '').trim().toLowerCase();
    });

    var idx = function (name) {
      return headers.indexOf(name.toLowerCase());
    };

    var iUserId = idx('UserID');
    var iName = idx('Name');
    var iEmail = idx('Email');
    var iRole = idx('Role');
    var iAvatar = idx('Avatar');
    var iTelegram = idx('TelegramChatId');
    var iPassword = idx('Password');
    var iActive = idx('Active') !== -1 ? idx('Active') : idx('Status');

    for (var r = 1; r < values.length; r++) {
      var row = values[r];
      var rowEmail = iEmail >= 0 ? String(row[iEmail] || '').trim().toLowerCase() : '';
      var rowId = iUserId >= 0 ? String(row[iUserId] || '').trim().toLowerCase() : '';

      if ((rowEmail && rowEmail === idNorm) || (rowId && rowId === idNorm)) {
        if (iActive >= 0) {
          var status = String(row[iActive] || '').trim().toLowerCase();
          if (['false', '0', 'no', 'disabled', 'inactive', 'revoked'].indexOf(status) !== -1) {
            return { ok: false, error: 'Account is disabled.' };
          }
        }
        var storedPwd = iPassword >= 0 ? row[iPassword] : '';
        if (!verifyPassword_(password, storedPwd)) {
          return { ok: false, error: 'Invalid credentials.' };
        }
        matchedUser = {
          userId: iUserId >= 0 ? String(row[iUserId] || '') : '',
          name: iName >= 0 ? String(row[iName] || '') : 'FlowSpace Member',
          email: iEmail >= 0 ? String(row[iEmail] || '') : '',
          role: iRole >= 0 ? String(row[iRole] || 'Member') : 'Member',
          avatar: iAvatar >= 0 ? String(row[iAvatar] || '') : '',
          telegramChatId: iTelegram >= 0 ? String(row[iTelegram] || '') : '',
        };
        break;
      }
    }
  }

  if (!matchedUser) {
    return { ok: false, error: 'Invalid email / UserID or password.' };
  }

  var token = Utilities.getUuid() + '-' + Utilities.getUuid().replace(/-/g, '');
  var expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  var sessionPayload = {
    user: matchedUser,
    issuedAt: Date.now(),
    expiresAt: expiresAt,
  };

  getCache_().put('fs_sess_' + token, JSON.stringify(sessionPayload), SESSION_TTL_SECONDS);

  return {
    ok: true,
    token: token,
    expiresAt: expiresAt,
    user: {
      userId: matchedUser.userId,
      name: matchedUser.name,
      email: matchedUser.email,
      role: matchedUser.role,
      avatar: matchedUser.avatar,
      telegramLinked: Boolean(matchedUser.telegramChatId),
    },
  };
}

function getBootstrapData(token) {
  var session = requireAuth_(token);
  // TODO: merge your existing FlowSpace workspace data (projects, tasks, etc.) here!
  return {
    ok: true,
    user: {
      userId: session.user.userId,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
      avatar: session.user.avatar,
      telegramLinked: Boolean(session.user.telegramChatId),
    },
    session: {
      issuedAt: session.issuedAt,
      expiresAt: session.expiresAt,
      ttlHours: 6,
    },
    workspace: {
      name: 'FlowSpace',
      gateStatus: 'authenticated',
      sheets: getSpreadsheet_().getSheets().map(function (s) {
        return s.getName();
      }),
    },
  };
}

function logoutUser(token) {
  if (token) {
    getCache_().remove('fs_sess_' + String(token));
  }
  return { ok: true };
}

function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var expectedSecret = PropertiesService.getScriptProperties().getProperty(
      'APPS_SCRIPT_SHARED_SECRET'
    );
    if (expectedSecret && !timingSafeEquals_(payload.apiSecret || '', expectedSecret)) {
      return jsonResponse_({ ok: false, error: 'Forbidden' });
    }

    var action = String(payload.action || '').toLowerCase();
    if (action === 'login') {
      return jsonResponse_(loginUser(payload.identifier, payload.password));
    }
    if (action === 'bootstrap') {
      return jsonResponse_(getBootstrapData(payload.token));
    }
    if (action === 'logout') {
      return jsonResponse_(logoutUser(payload.token));
    }
    return jsonResponse_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err.message });
  }
}

function doGet() {
  return jsonResponse_({ ok: true, service: 'FlowSpace Login Gate API' });
}
