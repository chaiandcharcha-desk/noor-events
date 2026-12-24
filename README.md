# Noor Events: 3D event planner (practice)

ഒരു event-ന്റെ setup 3D-യിൽ കാണാനുള്ള പേജ്: Wedding, Ramadan, Corporate, Majlis, Create your own. വിലകൾ ഇതിൽ ഇല്ല.

## ഓടിക്കാൻ
```powershell
python -m http.server 5520
```
എന്നിട്ട് http://localhost:5520 (internet വേണം: 3D library, fonts).

| ഫയൽ | ജോലി |
|---|---|
| `index.html` | അസ്ഥികൂടം |
| `style.css` | നിറം, ഫോൺ / computer layout |
| `data.js` | packages, stations |
| `app.js` | ബട്ടണുകൾ |
| `scene.js` | 3D ഹാൾ, camera, premium അലങ്കാരം |
| `sets.js` | Wedding-ന്റെ kosha, വധൂവരന്മാർ; Ramadan പീരങ്കി; ഈന്തപ്പനകൾ |
| `halls.js` | Corporate stage, LED screen; Majlis കൂടാരം, ബുഖൂർ |

## പരിശീലനം
1. `sets.js`-ൽ `petalsPink` നിറങ്ങൾ മാറ്റൂ.
2. `walk / 9` എന്നതിലെ 9 മാറ്റി നടത്തത്തിന്റെ വേഗം മാറ്റൂ.
3. `data.js`-ൽ ഒരു package-ന്റെ `tier` മാറ്റി ഹാൾ എങ്ങനെ മാറുന്നു എന്ന് നോക്കൂ.
