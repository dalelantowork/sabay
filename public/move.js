'use strict';
/* Exercise guide, weekly schedule and timer. Icons: Tabler Icons (MIT). */
const ICON = {"walk": "<path d=\"M11 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M7 21l3 -4\" /><path d=\"M16 21l-2 -4l-3 -3l1 -6\" /><path d=\"M6 12l2 -3l4 -1l3 3l3 1\" />", "run": "<path d=\"M11.007 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M4 17l5 1l.75 -1.5\" /><path d=\"M15 21v-4l-4 -3l1 -6\" /><path d=\"M7 12v-3l5 -1l3 3l3 1\" />", "bike": "<path d=\"M2 18a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" /><path d=\"M16 18a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" /><path d=\"M12 19v-4l-3 -3l5 -4l2 3h3\" /><path d=\"M13.007 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "stairs-up": "<path d=\"M22 6h-5v5h-5v5h-5v5h-5\" /><path d=\"M6 10v-7\" /><path d=\"M3 6l3 -3l3 3\" />", "jump-rope": "<path d=\"M6 14v-6a3 3 0 1 1 6 0v8a3 3 0 0 0 6 0v-6\" /><path d=\"M16 5a2 2 0 0 1 2 -2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2a2 2 0 0 1 -2 -2l0 -3\" /><path d=\"M4 16a2 2 0 0 1 2 -2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2a2 2 0 0 1 -2 -2l0 -3\" />", "swimming": "<path d=\"M14 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M6 11l4 -2l3.5 3l-1.5 2\" /><path d=\"M3 16.75a2.4 2.4 0 0 0 1 .25a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 1 -.25\" />", "barbell": "<path d=\"M2 12h1\" /><path d=\"M6 8h-2a1 1 0 0 0 -1 1v6a1 1 0 0 0 1 1h2\" /><path d=\"M6 7v10a1 1 0 0 0 1 1h1a1 1 0 0 0 1 -1v-10a1 1 0 0 0 -1 -1h-1a1 1 0 0 0 -1 1\" /><path d=\"M9 12h6\" /><path d=\"M15 7v10a1 1 0 0 0 1 1h1a1 1 0 0 0 1 -1v-10a1 1 0 0 0 -1 -1h-1a1 1 0 0 0 -1 1\" /><path d=\"M18 8h2a1 1 0 0 1 1 1v6a1 1 0 0 1 -1 1h-2\" /><path d=\"M22 12h-1\" />", "stretching": "<path d=\"M14 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M5 20l5 -.5l1 -2\" /><path d=\"M18 20v-5h-5.5l2.5 -6.5l-5.5 1l1.5 2\" />", "yoga": "<path d=\"M4 20h4l1.5 -3\" /><path d=\"M17 20l-1 -5h-5l1 -7\" /><path d=\"M4 10l4 -1l4 -1l4 1.5l4 1.5\" /><path d=\"M10.007 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "music": "<path d=\"M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" /><path d=\"M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" /><path d=\"M9 17v-13h10v13\" /><path d=\"M9 8h10\" />", "ball-basketball": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /><path d=\"M5.65 5.65l12.7 12.7\" /><path d=\"M5.65 18.35l12.7 -12.7\" /><path d=\"M12 3a9 9 0 0 0 9 9\" /><path d=\"M3 12a9 9 0 0 1 9 9\" />", "ball-tennis": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /><path d=\"M6 5.3a9 9 0 0 1 0 13.4\" /><path d=\"M18 5.3a9 9 0 0 0 0 13.4\" />", "home": "<path d=\"M5 12l-2 0l9 -9l9 9l-2 0\" /><path d=\"M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7\" /><path d=\"M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6\" />", "sunrise": "<path d=\"M3 17h1m16 0h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7m-9.7 5.7a4 4 0 0 1 8 0\" /><path d=\"M3 21l18 0\" /><path d=\"M12 9v-6l3 3m-6 0l3 -3\" />", "sun": "<path d=\"M8 12a4 4 0 1 0 8 0a4 4 0 1 0 -8 0\" /><path d=\"M3 12h1m8 -9v1m8 8h1m-9 8v1m-6.4 -15.4l.7 .7m12.1 -.7l-.7 .7m0 11.4l.7 .7m-12.1 -.7l-.7 .7\" />", "moon": "<path d=\"M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454l0 .008\" />", "cookie": "<path d=\"M8 13v.01\" /><path d=\"M12 17v.01\" /><path d=\"M12 12v.01\" /><path d=\"M16 14v.01\" /><path d=\"M11 8v.01\" /><path d=\"M13.148 3.476l2.667 1.104a4 4 0 0 0 4.656 6.14l.053 .132a3 3 0 0 1 0 2.296q -.745 1.18 -1.024 1.852q -.283 .684 -.66 2.216a3 3 0 0 1 -1.624 1.623q -1.572 .394 -2.216 .661q -.712 .295 -1.852 1.024a3 3 0 0 1 -2.296 0q -1.203 -.754 -1.852 -1.024q -.707 -.292 -2.216 -.66a3 3 0 0 1 -1.623 -1.624q -.397 -1.577 -.661 -2.216q -.298 -.718 -1.024 -1.852a3 3 0 0 1 0 -2.296q .719 -1.116 1.024 -1.852q .257 -.62 .66 -2.216a3 3 0 0 1 1.624 -1.623q 1.547 -.384 2.216 -.661q .687 -.285 1.852 -1.024a3 3 0 0 1 2.296 0\" />", "target": "<path d=\"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" /><path d=\"M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0\" /><path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" />", "activity": "<path d=\"M3 12h4l3 8l4 -16l3 8h4\" />", "check": "<path d=\"M5 12l5 5l10 -10\" />", "player-play": "<path d=\"M7 4v16l13 -8l-13 -8\" />", "settings": "<path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065\" /><path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />", "tools-kitchen-2": "<path d=\"M19 3v12h-5c-.023 -3.681 .184 -7.406 5 -12m0 12v6h-1v-3m-10 -14v17m-3 -17v3a3 3 0 1 0 6 0v-3\" />", "video": "<path d=\"M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4\" /><path d=\"M3 8a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2l0 -8\" />", "chevron-left": "<path d=\"M15 6l-6 6l6 6\" />", "chevron-right": "<path d=\"M9 6l6 6l-6 6\" />", "scale": "<path d=\"M7 20l10 0\" /><path d=\"M6 6l6 -1l6 1\" /><path d=\"M12 3l0 17\" /><path d=\"M9 12l-3 -6l-3 6a3 3 0 0 0 6 0\" /><path d=\"M21 12l-3 -6l-3 6a3 3 0 0 0 6 0\" />", "calendar": "<path d=\"M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12\" /><path d=\"M16 3v4\" /><path d=\"M8 3v4\" /><path d=\"M4 11h16\" />", "heart": "<path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572\" />", "flame": "<path d=\"M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.294 -2.333 5.588c0 3.704 3.134 6.706 7 6.706c3.866 0 7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235\" />", "plus": "<path d=\"M12 5l0 14\" /><path d=\"M5 12l14 0\" />", "camera": "<path d=\"M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2\" /><path d=\"M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\" />", "hand-finger": "<path d=\"M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5\" /><path d=\"M11 11.5v-2a1.5 1.5 0 1 1 3 0v2.5\" /><path d=\"M14 10.5a1.5 1.5 0 0 1 3 0v1.5\" /><path d=\"M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47\" />", "bowl": "<path d=\"M4 8h16a1 1 0 0 1 1 1v.5c0 1.5 -2.517 5.573 -4 6.5v1a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-1c-1.687 -1.054 -4 -5 -4 -6.5v-.5a1 1 0 0 1 1 -1\" />", "credit-card": "<path d=\"M3 8a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3l0 -8\" /><path d=\"M3 10l18 0\" /><path d=\"M7 15l.01 0\" /><path d=\"M11 15l2 0\" />", "meat": "<path d=\"M13.62 8.382l1.966 -1.967a2 2 0 1 1 3.414 -1.415a2 2 0 1 1 -1.413 3.414l-1.82 1.821\" /><path d=\"M5.904 18.596c2.733 2.734 5.9 4 7.07 2.829c1.172 -1.172 -.094 -4.338 -2.828 -7.071c-2.733 -2.734 -5.9 -4 -7.07 -2.829c-1.172 1.172 .094 4.338 2.828 7.071\" /><path d=\"M7.5 16l1 1\" /><path d=\"M12.975 21.425c3.905 -3.906 4.855 -9.288 2.121 -12.021c-2.733 -2.734 -8.115 -1.784 -12.02 2.121\" />", "droplet": "<path d=\"M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546\" />", "trophy": "<path d=\"M8 21l8 0\" /><path d=\"M12 17l0 4\" /><path d=\"M7 4l10 0\" /><path d=\"M17 4v8a5 5 0 0 1 -10 0v-8\" /><path d=\"M3 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M17 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "flag": "<path d=\"M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1 -7 0a5 5 0 0 0 -7 0v-9\" /><path d=\"M5 21v-7\" />", "bulb": "<path d=\"M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7\" /><path d=\"M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3\" /><path d=\"M9.7 17l4.6 0\" />", "chef-hat": "<path d=\"M12 3c1.918 0 3.52 1.35 3.91 3.151a4 4 0 0 1 2.09 7.723l0 7.126h-12v-7.126a4 4 0 1 1 2.092 -7.723a4 4 0 0 1 3.908 -3.151\" /><path d=\"M6.161 17.009l11.839 -.009\" />", "refresh": "<path d=\"M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4\" /><path d=\"M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\" />", "paw": "<path d=\"M14.7 13.5c-1.1 -2 -1.441 -2.5 -2.7 -2.5c-1.259 0 -1.736 .755 -2.836 2.747c-.942 1.703 -2.846 1.845 -3.321 3.291c-.097 .265 -.145 .677 -.143 .962c0 1.176 .787 2 1.8 2c1.259 0 3 -1 4.5 -1s3.241 1 4.5 1c1.013 0 1.8 -.823 1.8 -2c0 -.285 -.049 -.697 -.146 -.962c-.475 -1.451 -2.512 -1.835 -3.454 -3.538\" /><path d=\"M20.188 8.082a1.039 1.039 0 0 0 -.406 -.082h-.015c-.735 .012 -1.56 .75 -1.993 1.866c-.519 1.335 -.28 2.7 .538 3.052c.129 .055 .267 .082 .406 .082c.739 0 1.575 -.742 2.011 -1.866c.516 -1.335 .273 -2.7 -.54 -3.052l-.001 0\" /><path d=\"M9.474 9c.055 0 .109 0 .163 -.011c.944 -.128 1.533 -1.346 1.32 -2.722c-.203 -1.297 -1.047 -2.267 -1.932 -2.267c-.055 0 -.109 0 -.163 .011c-.944 .128 -1.533 1.346 -1.32 2.722c.204 1.293 1.048 2.267 1.933 2.267\" /><path d=\"M16.456 6.733c.214 -1.376 -.375 -2.594 -1.32 -2.722a1.164 1.164 0 0 0 -.162 -.011c-.885 0 -1.728 .97 -1.93 2.267c-.214 1.376 .375 2.594 1.32 2.722c.054 .007 .108 .011 .162 .011c.885 0 1.73 -.974 1.93 -2.267\" /><path d=\"M5.69 12.918c.816 -.352 1.054 -1.719 .536 -3.052c-.436 -1.124 -1.271 -1.866 -2.009 -1.866c-.14 0 -.277 .027 -.407 .082c-.816 .352 -1.054 1.719 -.536 3.052c.436 1.124 1.271 1.866 2.009 1.866c.14 0 .277 -.027 .407 -.082\" />", "bath": "<path d=\"M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-3a1 1 0 0 1 1 -1\" /><path d=\"M6 12v-7a2 2 0 0 1 2 -2h3v2.25\" /><path d=\"M4 21l1 -1.5\" /><path d=\"M20 21l-1 -1.5\" />", "zzz": "<path d=\"M4 12h6l-6 8h6\" /><path d=\"M14 4h6l-6 8h6\" />", "ball-football": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /><path d=\"M12 7l4.76 3.45l-1.76 5.55h-6l-1.76 -5.55l4.76 -3.45\" /><path d=\"M12 7v-4m3 13l2.5 3m-.74 -8.55l3.74 -1.45m-11.44 7.05l-2.56 2.95m.74 -8.55l-3.74 -1.45\" />", "shopping-bag": "<path d=\"M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304\" /><path d=\"M9 11v-5a3 3 0 0 1 6 0v5\" />", "arrow-bounce": "<path d=\"M10 18h4\" /><path d=\"M3 8a9 9 0 0 1 9 9v1l1.428 -4.285a12 12 0 0 1 6.018 -6.938l.554 -.277\" /><path d=\"M15 6h5v5\" />", "wind": "<path d=\"M5 8h8.5a2.5 2.5 0 1 0 -2.34 -3.24\" /><path d=\"M3 12h15.5a2.5 2.5 0 1 1 -2.34 3.24\" /><path d=\"M4 16h5.5a2.5 2.5 0 1 1 -2.34 3.24\" />", "rotate-clockwise": "<path d=\"M4.05 11a8 8 0 1 1 .5 4m-.5 5v-5h5\" />", "eye": "<path d=\"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\" /><path d=\"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6\" />", "balloon": "<path d=\"M14 8a2 2 0 0 0 -2 -2\" /><path d=\"M6 8a6 6 0 1 1 12 0c0 4.97 -2.686 9 -6 9s-6 -4.03 -6 -9\" /><path d=\"M12 17v1a2 2 0 0 1 -2 2h-3a2 2 0 0 0 -2 2\" />", "butterfly": "<path d=\"M12 18.176a3 3 0 1 1 -4.953 -2.449l-.025 .023a4.502 4.502 0 0 1 1.483 -8.75c1.414 0 2.675 .652 3.5 1.671a4.5 4.5 0 1 1 4.983 7.079a3 3 0 1 1 -4.983 2.25l-.005 .176\" /><path d=\"M12 19v-10\" /><path d=\"M9 3l3 2l3 -2\" />", "mountain": "<path d=\"M3 20h18l-6.921 -14.612a2.3 2.3 0 0 0 -4.158 0l-6.921 14.612\" /><path d=\"M7.5 11l2 2.5l2.5 -2.5l2 3l2.5 -2\" />", "karate": "<path d=\"M3 9l4.5 1l3 2.5\" /><path d=\"M13 21v-8l3 -5.5\" /><path d=\"M8 4.5l4 2l4 1l4 3.5l-2 3.5\" /><path d=\"M15.007 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "ball-volleyball": "<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\" /><path d=\"M12 12a8 8 0 0 0 8 4\" /><path d=\"M7.5 13.5a12 12 0 0 0 8.5 6.5\" /><path d=\"M12 12a8 8 0 0 0 -7.464 4.928\" /><path d=\"M12.951 7.353a12 12 0 0 0 -9.88 4.111\" /><path d=\"M12 12a8 8 0 0 0 -.536 -8.928\" /><path d=\"M15.549 15.147a12 12 0 0 0 1.38 -10.611\" />", "skateboarding": "<path d=\"M5.5 15h3.5l.75 -1.5\" /><path d=\"M14 19v-5l-2.5 -3l2.5 -4\" /><path d=\"M8 8l3 -1h4l1 3h3\" /><path d=\"M17.5 21a.5 .5 0 1 0 0 -1a.5 .5 0 0 0 0 1\" /><path d=\"M3 18c0 .552 .895 1 2 1h14c1.105 0 2 -.448 2 -1\" /><path d=\"M6.5 21a.5 .5 0 1 0 0 -1a.5 .5 0 0 0 0 1\" /><path d=\"M14.007 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "disc-golf": "<path d=\"M5 5h14\" /><path d=\"M6 5c.32 6.744 2.74 9.246 6 10\" /><path d=\"M18 5c-.32 6.744 -2.74 9.246 -6 10\" /><path d=\"M10 5c0 4.915 .552 7.082 2 10\" /><path d=\"M14 5c0 4.915 -.552 7.082 -2 10\" /><path d=\"M12 15v6\" /><path d=\"M12 3v2\" /><path d=\"M7 16c.64 .64 1.509 1 2.414 1h5.172c.905 0 1.774 -.36 2.414 -1\" /><path d=\"M11 21h2\" />", "plant": "<path d=\"M7 15h10v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-4\" /><path d=\"M12 9a6 6 0 0 0 -6 -6h-3v2a6 6 0 0 0 6 6h3\" /><path d=\"M12 11a6 6 0 0 1 6 -6h3v1a6 6 0 0 1 -6 6h-3\" /><path d=\"M12 15l0 -6\" />", "bucket": "<path d=\"M4 7a8 4 0 1 0 16 0a8 4 0 1 0 -16 0\" /><path d=\"M4 7c0 .664 .088 1.324 .263 1.965l2.737 10.035c.5 1.5 2.239 2 5 2s4.5 -.5 5 -2c.333 -1 1.246 -4.345 2.737 -10.035a7.45 7.45 0 0 0 .263 -1.965\" />", "dog": "<path d=\"M11 5h2\" /><path d=\"M19 12c-.667 5.333 -2.333 8 -5 8h-4c-2.667 0 -4.333 -2.667 -5 -8\" /><path d=\"M11 16c0 .667 .333 1 1 1s1 -.333 1 -1h-2\" /><path d=\"M12 18v2\" /><path d=\"M10 11v.01\" /><path d=\"M14 11v.01\" /><path d=\"M5 4l6 .97l-6.238 6.688a1.021 1.021 0 0 1 -1.41 .111a.953 .953 0 0 1 -.327 -.954l1.975 -6.815\" /><path d=\"M19 4l-6 .97l6.238 6.688c.358 .408 .989 .458 1.41 .111a.953 .953 0 0 0 .327 -.954l-1.975 -6.815\" />", "baby-carriage": "<path d=\"M6 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M16 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M2 5h2.5l1.632 4.897a6 6 0 0 0 5.693 4.103h2.675a5.5 5.5 0 0 0 0 -11h-.5v6\" /><path d=\"M6 9h14\" /><path d=\"M9 17l1 -3\" /><path d=\"M16 14l1 3\" />", "kayak": "<path d=\"M6.414 6.414a2 2 0 0 0 0 -2.828l-1.414 -1.414l-2.828 2.828l1.414 1.414a2 2 0 0 0 2.828 0\" /><path d=\"M17.586 17.586a2 2 0 0 0 0 2.828l1.414 1.414l2.828 -2.828l-1.414 -1.414a2 2 0 0 0 -2.828 0\" /><path d=\"M6.5 6.5l11 11\" /><path d=\"M22 2.5c-9.983 2.601 -17.627 7.952 -20 19.5c9.983 -2.601 17.627 -7.952 20 -19.5\" /><path d=\"M6.5 12.5l5 5\" /><path d=\"M12.5 6.5l5 5\" />", "treadmill": "<path d=\"M9 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M3 14l4 1l.5 -.5\" /><path d=\"M12 18v-3l-3 -2.923l.75 -5.077\" /><path d=\"M6 10v-2l4 -1l2.5 2.5l2.5 .5\" /><path d=\"M21 22a1 1 0 0 0 -1 -1h-16a1 1 0 0 0 -1 1\" /><path d=\"M18 21l1 -11l2 -1\" />", "roller-skating": "<path d=\"M5.905 5h3.418a1 1 0 0 1 .928 .629l1.143 2.856a3 3 0 0 0 2.207 1.83l4.717 .926a2.084 2.084 0 0 1 1.682 2.045v.714a1 1 0 0 1 -1 1h-13.895a1 1 0 0 1 -1 -1.1l.8 -8a1 1 0 0 1 1 -.9\" /><path d=\"M6 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M14 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" />", "ping-pong": "<path d=\"M12.718 20.713a7.64 7.64 0 0 1 -7.48 -12.755l.72 -.72a7.643 7.643 0 0 1 9.105 -1.283l2.387 -2.345a2.08 2.08 0 0 1 3.057 2.815l-.116 .126l-2.346 2.387a7.644 7.644 0 0 1 -1.052 8.864\" /><path d=\"M11 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" /><path d=\"M9.3 5.3l9.4 9.4\" />", "golf": "<path d=\"M12 18v-15l7 4l-7 4\" /><path d=\"M9 17.67c-.62 .36 -1 .82 -1 1.33c0 1.1 1.8 2 4 2s4 -.9 4 -2c0 -.5 -.38 -.97 -1 -1.33\" />", "bowling": "<path d=\"M7 11v.01\" /><path d=\"M11 10v.01\" /><path d=\"M10 14v.01\" /><path d=\"M11.059 6.07a8 8 0 1 0 .32 15.81\" /><path d=\"M15.969 9h4\" /><path d=\"M14.969 5c0 1.5 1 2 1 4c0 2.5 -2 4.5 -2 7c0 2.6 1.9 6 1.9 6h4.1s2 -3.4 2 -6c0 -2.5 -2 -4.5 -2 -7c0 -2 1 -2.5 1 -4a3 3 0 1 0 -6 0\" />", "ball-baseball": "<path d=\"M5.636 18.364a9 9 0 1 0 12.728 -12.728a9 9 0 0 0 -12.728 12.728\" /><path d=\"M12.495 3.02a9 9 0 0 1 -9.475 9.475\" /><path d=\"M20.98 11.505a9 9 0 0 0 -9.475 9.475\" /><path d=\"M9 9l2 2\" /><path d=\"M13 13l2 2\" /><path d=\"M11 7l2 1\" /><path d=\"M7 11l1 2\" /><path d=\"M16 11l1 2\" /><path d=\"M11 16l2 1\" />", "heart-handshake": "<path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572\" /><path d=\"M12 6l-3.293 3.293a1 1 0 0 0 0 1.414l.543 .543c.69 .69 1.81 .69 2.5 0l1 -1a3.182 3.182 0 0 1 4.5 0l2.25 2.25\" /><path d=\"M12.5 15.5l2 2\" /><path d=\"M15 13l2 2\" />", "search": "<path d=\"M3 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\" /><path d=\"M21 21l-6 -6\" />", "world-search": "<path d=\"M21 12a9 9 0 1 0 -9 9\" /><path d=\"M3.6 9h16.8\" /><path d=\"M3.6 15h7.9\" /><path d=\"M11.5 3a17 17 0 0 0 0 18\" /><path d=\"M12.5 3a16.984 16.984 0 0 1 2.574 8.62\" /><path d=\"M15 18a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\" /><path d=\"M20.2 20.2l1.8 1.8\" />", "wash": "<path d=\"M3.486 8.965c.168 .02 .34 .033 .514 .035c.79 .009 1.539 -.178 2 -.5c.461 -.32 1.21 -.507 2 -.5c.79 -.007 1.539 .18 2 .5c.461 .322 1.21 .509 2 .5c.79 .009 1.539 -.178 2 -.5c.461 -.32 1.21 -.507 2 -.5c.79 -.007 1.539 .18 2 .5c.461 .322 1.21 .509 2 .5c.17 0 .339 -.014 .503 -.034\" /><path d=\"M3 6l1.721 10.329a2 2 0 0 0 1.973 1.671h10.612a2 2 0 0 0 1.973 -1.671l1.721 -10.329\" />", "shopping-cart": "<path d=\"M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M17 17h-11v-14h-2\" /><path d=\"M6 5l14 1l-1 7h-13\" />", "trekking": "<path d=\"M10 5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\" /><path d=\"M7 21l2 -4\" /><path d=\"M13 21v-4l-3 -3l1 -6l3 4l3 2\" /><path d=\"M10 14l-1.827 -1.218a2 2 0 0 1 -.831 -2.15l.28 -1.117a2 2 0 0 1 1.939 -1.515h1.439l4 1l3 -2\" /><path d=\"M17 12v9\" /><path d=\"M16 20h2\" />", "circle-dashed": "<path d=\"M8.56 3.69a9 9 0 0 0 -2.92 1.95\" /><path d=\"M3.69 8.56a9 9 0 0 0 -.69 3.44\" /><path d=\"M3.69 15.44a9 9 0 0 0 1.95 2.92\" /><path d=\"M8.56 20.31a9 9 0 0 0 3.44 .69\" /><path d=\"M15.44 20.31a9 9 0 0 0 2.92 -1.95\" /><path d=\"M20.31 15.44a9 9 0 0 0 .69 -3.44\" /><path d=\"M20.31 8.56a9 9 0 0 0 -1.95 -2.92\" /><path d=\"M15.44 3.69a9 9 0 0 0 -3.44 -.69\" />", "sparkles": "<path d=\"M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6\" />", "sword": "<path d=\"M20 4v5l-9 7l-4 4l-3 -3l4 -4l7 -9l5 0\" /><path d=\"M6.5 11.5l6 6\" />", "shield-check": "<path d=\"M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06\" /><path d=\"M15 19l2 2l4 -4\" />", "users": "<path d=\"M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0\" /><path d=\"M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2\" /><path d=\"M16 3.13a4 4 0 0 1 0 7.75\" /><path d=\"M21 21v-2a4 4 0 0 0 -3 -3.85\" />", "pencil": "<path d=\"M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4\" /><path d=\"M13.5 6.5l4 4\" />"};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

// met = effort above resting (published activity value minus 1). Used for calories and for swapping like for like.
const EX = {
  walk: { n: 'Brisk walk', i: 'walk', met: 3, g: 'cardio', need: 'Comfortable shoes', feel: 'You can talk, but you can’t sing.', q: 'brisk walking technique for beginners',
    warm: 'Walk at an easy pace and let your arms swing.', main: 'Speed up until you breathe harder. Take quick, short steps and bend your elbows.', cool: 'Slow down until your breathing is normal again.',
    tips: ['Look ahead, not down at your phone.', 'Land on your heel and push off your toes.', 'Split it into two shorter walks if that’s easier.'] },
  jog: { n: 'Jog and walk', i: 'run', met: 5, g: 'cardio', need: 'Running shoes', feel: 'You can say a few words while jogging, and full sentences while walking.', q: 'run walk method for beginners',
    warm: 'Walk briskly to warm up your legs.', main: 'JOG', cool: 'Walk slowly, then stretch your calves and thighs.',
    tips: ['Jog slower than you think you should.', 'Keep your steps short and land softly.', 'Leave a day between jogs so your knees recover.'] },
  home: { n: 'Home cardio, no jumping', i: 'home', met: 4, g: 'cardio', need: 'A small clear space. Good for rainy days.', feel: 'You’re breathing hard but can still talk.', q: 'low impact cardio workout at home no jumping beginner',
    warm: 'March in place and roll your shoulders.', main: 'Do each for 1 minute, then repeat: fast march, side steps with arm raises, knee lifts, step back and reach, heel taps to the front. Rest 30 seconds when you need it.', cool: 'March slowly, then stretch your legs and chest.',
    tips: ['Keep one foot on the floor at all times.', 'Use bigger arm movements to make it harder.', 'Wear shoes if your floor is hard.'] },
  dance: { n: 'Dance workout', i: 'music', met: 4.5, g: 'cardio', need: 'Music and some space', feel: 'You’re sweating and still having fun.', q: 'beginner dance workout easy to follow Zumba',
    warm: 'Sway, step side to side and loosen your hips.', main: 'Follow a beginner dance video, or play your own songs and keep moving through each one.', cool: 'Finish with one slow song and some stretching.',
    tips: ['Moving counts more than getting the steps right.', 'Skip the jumps if your knees complain.', 'Do it together. It’s more fun.'] },
  bike: { n: 'Cycling', i: 'bike', met: 4.8, g: 'cardio', need: 'A bike and helmet, or a stationary bike', feel: 'Your legs are working and you can talk in short sentences.', q: 'cycling for beginners proper form',
    warm: 'Pedal easily in a light gear.', main: 'Hold a steady, moderate pace. Choose a gear that lets you pedal smoothly.', cool: 'Pedal lightly until your breathing settles.',
    tips: ['Your knee should stay slightly bent at the lowest point.', 'Wear a helmet and use lights at night.', 'Check your brakes before you go.'] },
  stairs: { n: 'Stair climbing', i: 'stairs-up', met: 4, g: 'cardio', need: 'Stairs with a handrail', feel: 'You’re breathing hard on the way up and recover on the way down.', q: 'stair climbing workout for beginners',
    warm: 'Walk on flat ground, then climb one slow flight.', main: 'Climb at a steady pace, walk down slowly, and repeat. Rest 30 seconds whenever you need to.', cool: 'Walk on flat ground and stretch your calves.',
    tips: ['Put your whole foot on each step.', 'Hold the rail on the way down.', 'Choose something else if your knees hurt.'] },
  rope: { n: 'Jump rope', i: 'jump-rope', met: 6, g: 'cardio', need: 'A rope and shoes', feel: 'Hard while jumping, so the breaks matter.', q: 'jump rope for beginners step by step',
    warm: 'March in place and circle your wrists and ankles.', main: 'Jump for 30 seconds, rest for 30 seconds, and repeat. No rope? Do the same movement without one.', cool: 'Walk around, then stretch your calves.',
    tips: ['Jump only a few centimeters high.', 'Turn the rope with your wrists, not your arms.', 'Skip this one if you have knee or ankle pain.'] },
  swim: { n: 'Swimming', i: 'swimming', met: 4.8, g: 'cardio', need: 'A pool, and someone else around', feel: 'Steady effort with short rests between laps.', q: 'swimming workout for beginners',
    warm: 'Swim or walk easily in the water.', main: 'Swim one lap at a comfortable pace, rest 20 to 30 seconds, and repeat. Any stroke works.', cool: 'Float or swim slowly.',
    tips: ['Breathe out while your face is in the water.', 'Stay where you can stand if you’re still learning.', 'Never swim alone.'] },
  ball: { n: 'Basketball', i: 'ball-basketball', met: 5.5, g: 'cardio', need: 'A ball, a court and court shoes', feel: 'Bursts of hard effort with short breaks.', q: 'basketball drills for beginners solo workout',
    warm: 'Jog lightly and dribble with both hands.', main: 'Play a casual game, or shoot, chase your rebound and repeat.', cool: 'Take slow free throws, then stretch.',
    tips: ['Bend your knees when you land.', 'Drink water at every break.', 'Count only the time you’re moving.'] },
  badminton: { n: 'Badminton', i: 'ball-tennis', met: 4.5, g: 'cardio', need: 'Rackets, a shuttlecock and a partner', feel: 'You’re moving most of the time and can still chat.', q: 'badminton basics for beginners',
    warm: 'Rally gently and circle your shoulders.', main: 'Play friendly games or keep a rally going. Return to the middle after each shot.', cool: 'Walk around and stretch your shoulders and calves.',
    tips: ['Stay on the balls of your feet.', 'Take small quick steps, not long lunges.', 'A good one to do together.'] },
  strA: { n: 'Strength A: legs and push', i: 'barbell', met: 2.5, g: 'strength', need: 'A mat or towel, and a wall', feel: 'The last 2 or 3 repeats feel hard, but your form stays good.', q: 'beginner full body strength workout at home no equipment',
    moves: [['Chair squat', '10 times', ['Stand in front of a chair, feet shoulder width apart.', 'Push your hips back and lower until you touch the seat.', 'Press through your heels to stand.'], 'chair squat for beginners'],
      ['Wall push-up', '10 times', ['Put your hands on a wall at chest height and step back.', 'Bend your elbows and bring your chest to the wall.', 'Push back. When it’s easy, move to your knees on the floor.'], 'wall push up to knee push up beginner'],
      ['Glute bridge', '12 times', ['Lie on your back, knees bent, feet flat.', 'Squeeze your buttocks and lift your hips.', 'Hold for 2 seconds and lower slowly.'], 'glute bridge proper form'],
      ['Knee plank', '20 seconds', ['Rest on your forearms and knees.', 'Keep a straight line from head to knees.', 'Tighten your stomach and keep breathing.'], 'knee plank proper form beginner']],
    tips: ['Slow and controlled beats fast.', 'Breathe out on the hard part.', 'Strength work helps you keep muscle while you lose weight.'] },
  strB: { n: 'Strength B: back and balance', i: 'barbell', met: 2.5, g: 'strength', need: 'A backpack with books or water bottles', feel: 'The last 2 or 3 repeats feel hard, but your form stays good.', q: 'beginner backpack strength workout at home',
    moves: [['Backpack row', '10 times', ['Hold the backpack and lean forward with a flat back.', 'Pull it to your stomach, elbows close to your sides.', 'Lower it slowly.'], 'backpack row exercise form'],
      ['Reverse lunge', '8 each leg', ['Stand tall and hold a wall if you need balance.', 'Step one foot back and lower your back knee toward the floor.', 'Push through your front heel to stand.'], 'reverse lunge for beginners'],
      ['Backpack deadlift', '10 times', ['Hold the backpack in front of your thighs.', 'Push your hips back with a flat back until it reaches your knees.', 'Squeeze your buttocks to stand up.'], 'backpack romanian deadlift form'],
      ['Dead bug', '8 each side', ['Lie on your back, arms up, knees bent over your hips.', 'Lower the opposite arm and leg slowly.', 'Keep your lower back on the floor, then switch.'], 'dead bug exercise for beginners']],
    tips: ['Start with a light backpack.', 'Keep your back flat, never rounded.', 'Add a book when all sets feel easy.'] },
  strC: { n: 'Strength C: core and hips', i: 'yoga', met: 2.5, g: 'strength', need: 'A mat or towel', feel: 'Your middle is working and your neck stays relaxed.', q: 'beginner core workout at home low impact',
    moves: [['Bird dog', '8 each side', ['Start on your hands and knees.', 'Reach one arm forward and the opposite leg back.', 'Hold for 2 seconds, then switch.'], 'bird dog exercise proper form'],
      ['Side leg raise', '12 each leg', ['Lie on your side with your legs straight.', 'Lift your top leg without rolling back.', 'Lower it slowly.'], 'side lying leg raise form'],
      ['Glute bridge', '12 times', ['Lie on your back, knees bent, feet flat.', 'Lift your hips and squeeze.', 'Lower slowly.'], 'glute bridge proper form'],
      ['Side plank on knees', '15 seconds each side', ['Lie on your side on your forearm, knees bent.', 'Lift your hips into a straight line.', 'Keep breathing.'], 'side plank on knees beginner']],
    tips: ['Stop if your back hurts.', 'Move slowly and keep breathing.', 'Quality matters more than how many.'] },
  chores: { n: 'Active housework', i: 'home', met: 2.3, g: 'cardio', need: 'Things to clean', feel: 'You’re warm and moving the whole time.', q: 'cleaning workout at home',
    warm: 'Start with light tidying.', main: 'Sweep, mop, scrub or carry laundry without sitting down.', cool: 'Put things away slowly and stretch your back.',
    tips: ['Bend your knees, not your back, to lift things.', 'Switch hands when you sweep or mop.', 'Put music on and keep moving.'] },
  stroll: { n: 'Easy walk', i: 'walk', met: 2, g: 'cardio', need: 'Comfortable shoes', feel: 'Relaxed. You can sing if you want to.', q: 'benefits of walking after meals',
    warm: 'Start slowly.', main: 'Keep walking at a comfortable pace. Good after meals or during phone calls.', cool: 'Ease off for the last minute.',
    tips: ['Walk with each other and catch up on the day.', 'Walk to the store instead of riding.', 'Watch for traffic if you’re on your phone.'] },
  stretch: { n: 'Easy stretch', i: 'stretching', met: 0, g: 'rest', need: 'A mat or towel', feel: 'A gentle pull, never pain.', q: '10 minute full body stretch for beginners',
    warm: 'Breathe slowly and roll your neck and shoulders.', main: 'Hold each for 30 seconds: calves against a wall, front of thighs, back of thighs, hips, chest, then a child’s pose.', cool: 'Lie down and take ten slow breaths.',
    tips: ['Don’t bounce.', 'This is your rest day, so skipping it is fine.', 'Rest is when your muscles recover.'] }
};
const STYLES = { low: ['Easy on the joints', 'Walking, dancing and home cardio', 'walk'], mix: ['Add some jogging', 'Shorter sessions, harder effort', 'run'], str: ['Build strength', 'Strength 3 days, easy walks between', 'barbell'], none: ['No exercise', 'Food only, so it takes longer', 'tools-kitchen-2'] };
for (const [x, [c, a]] of Object.entries(FIT.FIRST)) Object.assign(EX[x], { c, a: a.split(', '), first: 1 });
for (const [x, e] of Object.entries(FIT.MORE)) EX[x] = e;
let CARDIO, STRENGTH; const relist = () => { const on = Object.keys(EX).filter(x => !EX[x].off); CARDIO = on.filter(x => EX[x].g === 'cardio'); STRENGTH = on.filter(x => EX[x].g === 'strength'); }; relist();
const OWNICON = { run: 'walk', cardio: 'activity', str: 'barbell', sport: 'ball-football', dance: 'music', flex: 'yoga', life: 'home' };
function cleanOwn(o) { // an exercise someone added, with only the parts and characters we expect
  const c = FIT.clean, num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; }, l = (v, n) => (Array.isArray(v) ? v : []).map(x => c(x, 220)).filter(Boolean).slice(0, n); if (!o || !/^u[0-9a-f]{10}$/.test(o.id) || !c(o.n, 40) || !OWNICON[o.c] || !l(o.how, 7).length) return null;
  return { id: o.id, n: c(o.n, 40), c: o.c, met: num(o.met, .3, 9), d: Math.round(num(o.d, 5, 180)), yt: /^[\w-]{11}$/.test(o.yt) ? o.yt : undefined, vt: c(o.vt, 120) || undefined, by: c(o.by, 60) || undefined, need: c(o.need), feel: c(o.feel), warm: c(o.warm), cool: c(o.cool), how: l(o.how, 7), tips: l(o.tips, 4), mus: c(o.mus, 100) || undefined, care: c(o.care) || undefined, a: l(o.a, 3), src: o.src && /^https:\/\//.test(o.src.u) ? { t: c(o.src.t, 100), u: encodeURI(decodeURI(String(o.src.u).slice(0, 400))).replace(/['"<>]/g, '') } : undefined, off: o.off ? true : undefined };
}
function useOwn(list) { for (const o of list) EX[o.id] = { ...o, i: OWNICON[o.c], g: o.c === 'str' ? 'strength' : 'cardio', q: o.vt || o.n + ' for beginners proper form', main: o.yt ? 'Follow the video. Rest when you need to.' : 'Follow the steps above at a pace that feels right. Rest when you need to.', mine: 1 }; relist(); }
const five = n => Math.round(n / 5) * 5;
const RAMP = [.5, .65, .8]; // first three weeks are shorter
const weekMin = (T, w) => w < 3 ? Math.max(15, five(T * RAMP[w])) : T;
const daysBetween = (a, b) => Math.round((dparse(b) - dparse(a)) / 864e5);

function template(style, T, add = 0) { // Sunday first. add = extra brisk walking on the 6 active days
  const days = base(style, T);
  if (add) days.forEach((d, i) => { if (!i) return; const w = d.find(e => e[0] === 'walk'); w ? w[1] += add : d.push(['walk', add]); });
  return days;
}
function base(style, T) {
  const s = x => T >= 30 ? [[x, 20], ['walk', T - 20]] : [[x, 20]], long = five(T * 1.2);
  const jog = m => m > 45 ? [['jog', 45], ['walk', Math.max(10, five((m - 45) * 5 / 3))]] : [['jog', m]];
  if (style === 'str') return [[['stretch', 10]], [['strA', 20], ['walk', 10]], [['walk', 20]], [['strB', 20], ['walk', 10]], [['stretch', 10]], [['strC', 20], ['walk', 10]], [['walk', 20]]];
  return style === 'mix' ? [[['stretch', 10]], jog(T), s('strA'), [['dance', T]], [['walk', T]], s('strB'), jog(T)]
    : [[['stretch', 10]], [['walk', T]], s('strA'), [['home', T]], [['walk', T]], s('strB'), [['dance', long]]];
}
const metWeek = (() => { const c = {}; return (style, T, w, add = 0) => { const t = weekMin(T, w), a = w < 3 ? 0 : add, k = style + t + '+' + a; return c[k] ??= template(style, t, a).flat().reduce((a, [x, m]) => a + EX[x].met * m, 0); }; })();
// average calories a day from the schedule in a given week
const moveRate = (mv, kg, w) => mv && mv.style !== 'none' ? metWeek(mv.style, mv.T, w, mv.add) * 3.5 * kg / 200 / 7 * (mv.f ?? 1) : 0;
const exKcal = (x, min, kg = S.profile.kg) => Math.round(EX[x].met * 3.5 * kg / 200 * min);

// What the plan is worth on a day. It only sets how much to burn. The exercise itself is always chosen by the person.
function suggested(k) {
  const m = S.move; if (!m || k < m.start) return [];
  const w = Math.floor(daysBetween(m.start, k) / 7);
  return template(m.style, weekMin(m.T, w), w < 3 ? 0 : m.add || 0)[dparse(k).getDay()].map(([x, min], slot) => ({ x, min, slot }));
}
const dayGoal = k => suggested(k).reduce((a, e) => a + exKcal(e.x, e.min), 0);
// The day's goal follows what you chose when that's close to the plan (63 instead of 53). A much bigger choice keeps the plan's number, so the rest is earned as food.
function dayNeed(k) {
  const base = dayGoal(k); let t = 0; if (!base) return 0;
  for (const e of [...planned(k), ...extras(k)]) { const d = e.slot == null ? e : doneFor(k, e.slot); t += d ? d.k : exKcal(e.x, e.min); if (t >= base * .95) return t <= base * 1.25 ? t : base; }
  return base;
}
function planned(k) { // what you chose for this day, or every week on this day. Nothing is chosen for you
  if (S.picks[k]) return S.picks[k];
  const m = S.move, wk = m && k >= m.start && m.week && m.week[dparse(k).getDay()];
  return wk ? allot(wk, dayGoal(k) || typical()).map((e, slot) => ({ ...e, slot })) : [];
}
const typical = () => S.move ? Math.round(weekDays(today()).reduce((a, d) => a + dayGoal(d), 0) / 6) || exKcal('walk', 30) : exKcal('walk', 30);
// Share a burn goal between the chosen exercises. Strength stays at 20 minutes, the rest split what's left.
function allot(xs, kcal) {
  const st = xs.filter(x => EX[x].g === 'strength'), ca = xs.filter(x => EX[x].g === 'cardio');
  const left = Math.max(0, kcal - st.reduce((a, x) => a + exKcal(x, EX[x].d || 20), 0)) / (ca.length || 1);
  return xs.map(x => ({ x, min: EX[x].g === 'cardio' ? Math.max(10, Math.min(75, Math.ceil(left / (EX[x].met * 3.5 * S.profile.kg / 200) / 5 - .2) * 5)) : EX[x].g === 'strength' ? EX[x].d || 20 : 10 }));
}
const likeFor = (x, min, to) => EX[to].met ? Math.max(10, Math.min(90, five(min * EX[x].met / EX[to].met))) : min;
const doneList = k => S.moves[k] || [];
const doneFor = (k, slot) => doneList(k).find(e => e.slot === slot);
const moved = k => doneList(k).reduce((a, e) => a + e.k, 0);
function weekDays(k) { const d = (dparse(k).getDay() + 6) % 7, mon = shift(k, -d); return Array.from({ length: 7 }, (_, i) => shift(mon, i)); }
const work = k => planned(k).filter(e => EX[e.x].met > 0);
// Days in a row with the exercise done. Rest days in the plan don't break it. Without a plan, up to 2 rest days in a row are fine.
function streak() {
  const ks = Object.keys(S.moves).filter(k => S.moves[k].length && k <= today()).sort(); let n = 0, best = 0, gap = 0, hit = false; if (!ks.length) return { n, best, hit };
  for (let k = ks[0]; k <= today(); k = shift(k, 1)) {
    const inPlan = S.move && k >= S.move.start, g = (S.plan[k] && k < today() && S.plan[k].need) || (inPlan ? dayNeed(k) : 0), min = doneList(k).filter(e => EX[e.x].met).reduce((a, e) => a + e.min, 0);
    hit = g ? moved(k) >= g * .95 : min >= 10;
    if (hit) { n++; gap = 0; best = Math.max(best, n); } else if (k < today()) { if (g) n = 0; else if (!inPlan && ++gap > 2) n = 0; }
  }
  return { n, best, hit };
}
const BADGES = [[1, '🌱', 'Sprout'], [3, '🌿', 'Growing'], [7, '🔥', 'On fire'], [14, '⚡', 'Unstoppable'], [30, '🏅', 'Champion'], [60, '💎', 'Diamond'], [100, '👑', 'Legend']];
const badgeAt = n => BADGES.filter(b => n >= b[0]).pop();
function badgeCard() {
  const s = streak(), b = badgeAt(s.n), nx = BADGES.find(x => x[0] > s.n), from = b ? b[0] : 0;
  return `<section class="badge"><div class="btop"><div class="medal ${b ? '' : 'off'}" aria-hidden="true">${b ? b[1] : '🌱'}</div><div><h2>${b ? b[2] : 'Earn your first badge'}</h2><p class="soft">${s.n ? `${days(s.n)} in a row${s.hit ? '' : '. Exercise today to keep it going'}` : s.best ? 'Your streak ended. Start a new one today' : 'Exercise today to start a streak'}.</p></div></div>
  ${nx ? `<div class="track"><i style="width:${Math.round((s.n - from) / (nx[0] - from) * 100)}%"></i></div><p class="soft small">${days(nx[0] - s.n)} to ${nx[1]} ${nx[2]}</p>` : '<p class="soft small">You reached the top badge. Incredible!</p>'}
  <ol class="medals">${BADGES.map(x => `<li class="${s.best >= x[0] ? '' : 'off'}"><span aria-hidden="true">${x[1]}</span><small>${x[0]}</small></li>`).join('')}</ol><p class="soft small">${s.best ? `Best streak: ${days(s.best)}. ` : ''}The numbers are days in a row.${S.move ? ' Rest days in your plan don’t break it.' : ' Up to 2 rest days in a row are fine.'}</p></section>`;
}
function followed() { // share of planned exercise done in the last 7 full days, or null if it's too early to say
  if (!S.move || daysBetween(S.move.start, today()) < 7) return null;
  let p = 0, d = 0; for (let i = 1; i <= 7; i++) { const k = shift(today(), -i); p += dayGoal(k); d += moved(k); }
  return p ? Math.min(1, d / p) : null;
}

/* ---------- screens ---------- */
const amountOf = (x, min) => `${min} min${EX[x].met ? `, about ${exKcal(x, min)} calories` : ', optional'}`;
function moveRow(k, e, date) { // a date means it's in the week list, where nothing can be removed
  const d = e.slot == null ? e : doneFor(k, e.slot), x = d ? d.x : e.x, min = d ? d.min : e.min, future = k > today();
  return `<div class="mrow ${d ? 'done' : ''}"><button class="mopen" data-move="${k}|${e.slot ?? ''}|${x}|${min}">${ic(EX[x].i, 'chip')}<span>${EX[x].n}<small>${date ? date + ', ' : ''}${d && EX[x].met ? `${min} min, ${d.k} calories` : amountOf(x, min)}</small></span></button>` +
    (future ? '' : `<button class="tick" data-tick="${k}|${e.slot ?? ''}|${x}|${min}|${d ? d.id : ''}" aria-pressed="${!!d}" aria-label="${d ? 'Done. Tap to undo' : 'Mark ' + EX[x].n + ' as done'}">${ic('check')}</button>`) + (date ? '' : `<button class="rmex" data-rmex="${k}|${e.slot ?? ''}|${d ? d.id : ''}" aria-label="Remove ${EX[x].n}">×</button>`) + '</div>';
}
const extras = k => doneList(k).filter(e => e.slot == null || !planned(k).some(p => p.slot === e.slot)).map(e => ({ ...e, slot: null }));
const movesOn = (k, date) => [...planned(k), ...extras(k)].map(e => moveRow(k, e, date)).join('');
const EXTRAS = [['stroll', 15, 'Walk after a meal'], ['dance', 10, 'Dance to 3 songs'], ['chores', 20, 'Clean the house'], ['stairs', 10, 'Climb some stairs'], ['walk', 10, 'Quick brisk walk'], ['home', 10, 'Cardio while watching TV']];
function burnBar(k) {
  const goal = ask(k), got = moved(k), more = earned(k); if (!goal) return '';
  return `<div class="burnbar"><div class="track" role="img" aria-label="${fmt(got)} of ${fmt(goal)} exercise calories"><i style="width:${Math.min(100, Math.round(got / goal * 100))}%"></i></div><p class="soft small">${got >= goal * .95 ? `<strong class="good">Exercise goal done. 🎉</strong> You burned ${fmt(got)} calories${more ? ` and can eat ${fmt(more)} more` : ''}.` : `${fmt(got)} of ${fmt(goal)} calories burned with exercise${dayBook(k).extra ? `, including ${fmt(dayBook(k).extra)} catch-up` : ''}`}</p></div>`;
}
function chooser(k) { // nothing chosen yet: offer a few ideas, add nothing
  const left = Math.round(ask(k) - moved(k)); if (k !== today() || left <= 5 || planned(k).some(e => !doneFor(k, e.slot))) return '';
  return `<div class="choose"><p><strong>${moved(k) ? 'Keep going?' : 'What do you feel like doing?'}</strong> Pick anything you like. About ${fmt(left)} calories covers today.</p>${overBy(k) && !overBy(k).done ? '' : ideaRows(burnIdeas(left))}</div>`;
}
const weekDay = d => { const n = dparse(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); return movesOn(d, n) || `<p class="wkday"><span>${n}</span><span>${!dayGoal(d) ? 'Rest day' : d > today() ? `Your choice, about ${fmt(dayGoal(d))} calories` : 'No exercise'}</span></p>`; };
function moveCard(k) {
  const now = k === today(), rows = movesOn(k);
  const goal = ask(k), n = daysBetween('2026-01-01', k);
  const ex = [0, 1, 2].map(i => EXTRAS[(n * 3 + i) % EXTRAS.length]);
  const more = `<div class="exadd"><button class="btn quiet" data-do="addex">${ic('plus')} Add an exercise</button>${now ? `${doneList(k).filter(e => EX[e.x].met).reduce((t, e) => t + e.min, 0) >= 90 ? '<p class="soft small">You’ve done 90 minutes or more today. That’s plenty, so rest if you’re tired.</p>' : ''}<div class="hint"><h3>${ic('bulb')} ${losing() ? 'Quick ways to earn extra food' : 'Quick ideas'}</h3><div class="extras">${ex.map(([x, m, t]) => `<button data-more="${x}|${m}">${ic(EX[x].i)}<span>${t}<small>${m} min, about ${exKcal(x, m)} calories</small></span>${ic('plus')}</button>`).join('')}</div></div>` : ''}</div>`;
  return `<section class="meal"><header>${ic('activity')}<h2>${now ? 'Today’s exercise' : 'Exercise'}</h2><button class="link" data-do="addex">Add</button></header>
  ${burnBar(k)}${!goal && now ? `<p class="soft small" style="padding-top:.625rem">${S.move ? 'Rest day. Your body recovers today, but you can choose an exercise if you feel like moving.' : 'Choose what you feel like doing. What you burn is added to what you can eat today.'}</p>` : ''}${rows || (now && goal ? '' : '<p class="soft" style="padding-top:.75rem">No exercise here yet.</p>')}${chooser(k)}${more}</section>${now && !dayBook(k).owe ? onDate() : ''}`;
}
// Are we still heading for the goal date? If not, work out the smallest change that fixes it.
function slip() {
  const g = S.goal, p = S.profile; if (!g || g.done || !g.due || reached(g, p)) return null;
  const kg = nowKg(), left = daysBetween(today(), g.due), eta = g.up && kg >= goalKg(g) ? 0 : daysTo(p, kg, goalKg(g), plan(p).target, S.move);
  return { kg, left, eta, late: eta - left };
}
function onDate() {
  const s = slip(); if (!s || s.late <= Math.max(4, s.left * .03)) return '';
  const g = S.goal, p = S.profile, x = s.left >= 14 ? solve(p, s.kg, goalKg(g), s.left, S.move || (g.up ? null : { style: 'low', start: today() })) : null, eat = plan(p).target, T = S.move ? S.move.T + (S.move.add || 0) : 0;
  const bits = x ? [x.T + x.add > T ? `exercise ${x.T + x.add} minutes a day${T ? ` instead of ${T}` : ''}` : '', (g.up ? x.eat > eat : x.eat < eat) ? `eat ${fmt(x.eat)} instead of ${fmt(eat)}` : ''].filter(Boolean) : [];
  const later = Number.isFinite(s.eta) ? longDate(shift(today(), s.eta)) : null, helps = bits.length && x.days < s.eta;
  return `<div class="note"><p><strong>You’re ${Number.isFinite(s.eta) ? 'about ' + (s.late < 14 ? s.late + ' days' : Math.round(s.late / 7) + ' weeks') : 'a bit'} behind ${longDate(g.due)}.</strong> That happens. ${helps ? `To ${x.ok ? 'get back on date' : `reach ${goalKg(g)} kg by about ${longDate(shift(today(), x.days))}`}, ${bits.join(' and ')}.` : 'A later date is the safe choice from here.'}</p>
  <div class="acts">${helps ? '<button class="link" data-do="catchup">Update my plan</button>' : ''}${later ? `<button class="link" data-do="later">Move date to ${longDate(shift(today(), s.eta))}</button>` : '<button class="link" data-do="goal">Change goal</button>'}</div></div>`;
}
function catchup() {
  const g = S.goal, s = slip(); if (!s) return; const x = solve(S.profile, s.kg, goalKg(g), s.left, S.move || { style: 'low', start: today() });
  if (g.up) g.plus = x.plus; else { if (!S.move) S.move = { style: 'low', start: today(), pref: {}, swap: {}, week: {} }; S.move.T = x.T; S.move.add = x.add; S.move.fresh = today(); }
  g.target = x.eat; if (!x.ok && Number.isFinite(x.days)) g.due = shift(today(), x.days);
  stamp(today()); if (!save()) return; render(); toast(`Plan updated. Aiming for ${longDate(g.due)}`);
}
function dropEx(k, slot, id) { // take an exercise off a day, whether it's ticked or not
  const picks = S.picks[k], moves = S.moves[k], e = id ? doneList(k).find(z => z.id === id) : planned(k).find(z => z.slot === slot); if (!e) return;
  if (id) S.moves[k] = doneList(k).filter(z => z.id !== id); if (slot != null) S.picks[k] = planned(k).filter(z => z.slot !== slot);
  stamp(k); if (!save()) return; render(); toast(`${EX[e.x].n} removed`, 'Undo', () => { if (picks) S.picks[k] = picks; else delete S.picks[k]; if (moves) S.moves[k] = moves; stamp(k); save(); render(); });
}
const namesNow = () => Object.keys(EX).filter(x => !EX[x].off).map(x => [x, EX[x].n, EX[x].a]);
const howMany = () => CARDIO.length + STRENGTH.length + 1;
let exCat = 'all';
function openAdd(k, look) { // search the list and add one, or just look at the steps. Nothing already there is replaced
  const now = k === today(), over = look ? null : overBy(k), burn = over && !over.done && !over.full ? over.more : 0, left = burn || (now ? ask(k) - moved(k) : 0); let min = left > 0 ? Math.max(10, Math.min(60, five(left / exKcal('walk', 100) * 100))) : 30, q = '';
  let own = true; const mins = x => look || (own && (EX[x].g === 'strength' || EX[x].vt)) ? EX[x].d || (EX[x].g === 'strength' ? 20 : 30) : min, // strength keeps its usual time until you change it
     row = x => `<button class="prow addrow" data-x="${x}">${ic(EX[x].i, 'chip')}<span>${EX[x].n}<small>${EX[x].met ? `${mins(x)} min, about ${exKcal(x, mins(x))} calories` : `${mins(x)} min, easy movement`}</small></span>${ic(look ? 'chevron-right' : 'plus')}</button>`;
  const d = sheet(`<div class="stack exlib"><div><h1 style="font-size:1.5rem">${look ? 'All exercises' : 'Add an exercise'}</h1><p class="soft">${look ? `${howMany()} to choose from. Tap one to see the steps.` : burn ? `About <strong>${fmt(burn)}</strong> calories covers ${over.first > 10 ? 'today’s exercise and ' : ''}what you ate over your target.` : left > 5 ? `You still need about <strong>${fmt(left)}</strong> calories today.` : now ? 'Everything you add on top earns extra food.' : 'It will be saved as done for this day.'}</p></div>
  <form class="exsearch" role="search">${ic('search')}<input id="xq" type="search" maxlength="150" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Search or add your own" aria-label="Search exercises, or type your own"></form>
  ${look ? '' : '<div class="field"><div class="lab">How long</div><div class="step"><button type="button" data-n="-5" aria-label="5 minutes less">−</button><output id="am"></output><button type="button" data-n="5" aria-label="5 minutes more">+</button></div></div>'}
  <button type="button" class="ytadd" id="yb">${ic('video', 'chip')}<span><b>Add a YouTube workout</b><small>Paste a link and we’ll check it</small></span>${ic('chevron-right')}</button>
  <div class="chips" role="group" aria-label="Kinds of exercise"></div><div id="xl"></div>${now && !look ? '<button class="link" data-do="pick" style="text-align:center">Plan several at once</button>' : ''}</div>`, look ? 'All exercises' : 'Add an exercise');
  const has = c => Object.keys(EX).some(x => !EX[x].off && (c === 'mine' ? EX[x].mine && S.own.some(o => o.id === x) : EX[x].c === c)), cats = Object.keys(FIT.CATS).filter(has); if (exCat !== 'all' && !cats.includes(exCat)) exCat = 'all';
  const draw = () => {
    if (!look) $('#am', d).textContent = `${min} min`; const f = q ? FIT.find(q, namesNow()) : null, all = Object.keys(EX).filter(x => !EX[x].off && (!EX[x].mine || S.own.some(o => o.id === x))), of = c => all.filter(x => c === 'mine' ? EX[x].mine : EX[x].c === c);
    $('.chips', d).hidden = !!q; $('.chips', d).innerHTML = [['all', 'All'], ...cats.map(c => [c, FIT.CATS[c][0]])].map(([c, n]) => `<button data-cat="${c}" aria-pressed="${exCat === c}">${n}</button>`).join('');
    $('#yb', d).hidden = !!FIT.yt(q); $('#yb', d).style.order = q ? 9 : '';
    if (FIT.yt(q)) $('#xl', d).innerHTML = `<button class="newex" id="nx">${ic('video')}<span>Add this YouTube workout<small>We’ll check the video and work out the calories</small></span>${ic('plus')}</button>`;
    else if (q) {
      const hits = [...new Set([...(f.same ? [f.same] : []), ...all.filter(x => FIT.match(q, EX[x].n, [...EX[x].a, FIT.CATS[EX[x].c][0]])).sort((a, b) => FIT.match(q, EX[b].n) - FIT.match(q, EX[a].n)), ...f.near])].filter(x => all.includes(x)).slice(0, 30);
      $('#xl', d).innerHTML = `${hits.length ? hits.map(row).join('') : '<p class="soft" style="padding:.5rem 0">Not in the list yet.</p>'}${f.same || FIT.clean(q).length < 3 ? '' : `<button class="newex" id="nx">${ic('sparkles')}<span>Add “${esc(FIT.clean(q, 120))}”<small>We’ll look it up and work out the steps and calories</small></span>${ic('plus')}</button>`}`;
    } else $('#xl', d).innerHTML = (exCat === 'all' ? cats : [exCat]).map(c => `<section><h2>${FIT.CATS[c][0]}</h2>${of(c).map(row).join('')}</section>`).join('');
    const nx = $('#nx', d); if (nx) nx.onclick = () => newExercise(q, k, look);
    d.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { exCat = b.dataset.cat; draw(); });
    d.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const x = b.dataset.x, m = mins(x); if (look) { openMove(k, null, x, m); return; } d.close(); now ? addPick(x, m) : logMove(k, null, x, m); });
  }; draw();
  $('#yb', d).onclick = () => openVideo(k, look); $('#xq', d).oninput = e => { q = e.target.value.trim(); draw(); }; $('.exsearch', d).onsubmit = e => { e.preventDefault(); const nx = $('#nx', d); if (nx && !d.querySelector('#xl .addrow')) nx.click(); else $('#xq', d).blur(); };
  d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { own = false; min = Math.max(5, Math.min(180, min + +b.dataset.n)); draw(); });
}
/* ---------- add your own: check the list first, then look it up, then check that it's real ---------- */
const NOTEX = { video: 'That video doesn’t look like a workout to follow.', not_exercise: 'That isn’t something you can do as a workout.', unsafe: 'It isn’t safe enough to add here.', unclear: 'We couldn’t find an exercise with that name.' };
const linkForm = `<form class="exsearch" id="yf">${ic('video')}<input id="yl" type="url" inputmode="url" maxlength="300" autocomplete="off" placeholder="Paste a YouTube link" aria-label="YouTube link"></form>`;
function wireLink(d, k, look) { // the link box, used in a few places
  const go = e => { e.preventDefault(); const v = $('#yl', d).value.trim(), er = $('#ye', d); if (FIT.yt(v)) newExercise(v, k, look); else { er.textContent = 'That doesn’t look like a YouTube link. In YouTube, tap Share, then Copy link.'; er.hidden = false; $('#yl', d).focus(); } }; $('#yf', d).onsubmit = go; const b = $('#yg', d); if (b) b.onclick = go;
}
function openVideo(k, look) {
  const d = sheet(`<div class="stack newx"><h1 style="font-size:1.5rem">Add a YouTube workout</h1><p>In YouTube, tap <strong>Share</strong>, then <strong>Copy link</strong>. Paste it here.</p>${linkForm}<p class="err" id="ye" role="alert" hidden></p><button class="btn" id="yg">Check this video</button><button class="link" id="bk">Back to the list</button></div>`, 'Add a YouTube workout'); wireLink(d, k, look); $('#bk', d).onclick = () => openAdd(k, look); $('#yl', d).focus();
}
async function newExercise(raw, k, look, sure) {
  const vid = FIT.yt(raw), text = vid ? '' : FIT.clean(raw, 120), back = () => { openAdd(k, look); }, useIt = x => { const now = k === today(), min = EX[x].d || (EX[x].g === 'strength' ? 20 : 30); if (look) { openMove(k, null, x, min); return; } $('#sheet').close(); now ? addPick(x, min) : logMove(k, null, x, min); };
  const card = (x, e = EX[x]) => `<div class="exmatch">${ic(e.i || OWNICON[e.c], 'chip')}<span><b>${e.n}</b><small>${e.d || 30} min, about ${Math.round(e.met * 3.5 * S.profile.kg / 200 * (e.d || 30))} calories</small></span><button class="btn" data-use="${x}">Use this</button></div>`;
  const show = (html, label) => { const d = sheet(`<div class="stack newx">${html}</div>`, label); const b = $('#bk', d); if (b) b.onclick = back; return d; };
  const alike = (xs, known = {}) => { const d = show(`<h1 style="font-size:1.5rem">Is it one of these?</h1><p>“${esc(text)}” looks like ${xs.length > 1 ? 'these exercises' : 'an exercise'} we already have.</p><div>${xs.map(x => card(x, known[x])).join('')}</div><button class="btn quiet" id="no">No, mine is different</button><button class="link" id="bk">Back to the list</button>`, 'Similar exercises'); d.querySelectorAll('[data-use]').forEach(b => b.onclick = () => { const x = b.dataset.use; if (known[x]) keepOwn(known[x]); useIt(x); }); $('#no', d).onclick = () => newExercise(text, k, look, true); };
  const same = x => { const d = show(`<h1 style="font-size:1.5rem">You already have this one</h1><p>${vid ? 'This video is already in your list' : `“${esc(text)}” is in the list`}${vid ||FIT.clean(text).toLowerCase() === EX[x].n.toLowerCase() ? '' : ` as ${EX[x].n}`}.</p>${card(x)}${vid ? '' : '<button class="btn quiet" id="yb">Add a YouTube workout instead</button>'}<button class="link" id="bk">Back to the list</button>`, 'Already in the list'); $('[data-use]', d).onclick = () => useIt(x); const y = $('#yb', d); if (y) y.onclick = () => openVideo(k, look); };
  if (vid) { const o = S.own.find(z => z.yt === vid); if (o) { if (o.off) keepOwn(o); same(o.id); return; } }
  const f = vid ? { near: [] } : FIT.find(text, namesNow()); if (f.same) { const o = S.own.find(z => z.id === f.same); if (EX[f.same].mine && !o) keepOwn({ ...EX[f.same] }); same(f.same); return; } if (!sure && !(FIT.workout(text) && text.split(' ').length > 4) && f.near.length) { alike(f.near.slice(0, 3)); return; }
  if (!me && !self.DEMO) { const d = show('<h1 style="font-size:1.5rem">Log in to add your own</h1><p>Looking up a new exercise needs an account and internet.</p><button class="btn" id="li">Log in</button><button class="link" id="bk">Back to the list</button>', 'Log in'); $('#li', d).onclick = () => openGate('login'); return; }
  const w = show(`<h1 style="font-size:1.5rem">Looking up ${vid ? 'your video' : `“${esc(text)}”`}</h1><div class="hunt">${plain() ? ic('world-search', 'chip xl') : S.game.pet ? petArt({ act: 'run', days: fullDays() }) : ''}</div><ol class="find"><li class="ok">${ic('check')}Not in your list yet</li><li>${ic('world-search')}${vid ? 'Finding it on YouTube' : 'Searching online'}</li><li>${ic('flame')}Working out the minutes, calories and steps</li><li>${ic('shield-check')}Checking that it’s a real, safe exercise</li></ol><p class="soft small">This can take up to a minute.</p>`, 'Looking it up'), token = w.firstChild;
  let r; try { r = await api('exercise', vid ? { link: raw } : { text, sure: !!sure }, 90000); } catch (e) { if (w.contains(token)) { const d = show(`<h1 style="font-size:1.5rem">Couldn’t look it up</h1><p>${esc(e.message)}</p><button class="btn" id="re">Try again</button>${vid ? '<button class="btn quiet" id="yb">Use another link</button>' : ''}<button class="link" id="bk">Back to the list</button>`, 'Couldn’t look it up'); if (vid) $('#yb', d).onclick = () => openVideo(k, look); $('#re', d).onclick = () => newExercise(raw, k, look, sure); } return; }
  const there = w.open && w.contains(token); // they may have closed it while waiting
  if (r.same && EX[r.same]) { if (there) same(r.same); return; }
  if (r.near) { const known = {}; for (const n of r.near) { const o = cleanOwn({ ...n.ex, id: n.id }); if (o) known[o.id] = o; } if (Object.keys(known).length) { if (there) alike(Object.keys(known), known); return; } }
  let o = r.ex && cleanOwn({ ...r.ex, id: r.id }); const typed = o && o.yt && S.own.find(z => z.vt === o.vt && !z.yt); if (typed) o = { ...typed, yt: o.yt, by: o.by }; // the title was added first, so the link joins it
  if (!o) { if (there) { const d = show(`<div class="stamp emo" aria-hidden="true">🤔</div><h1 style="font-size:1.5rem">${r.not === 'video' ? 'That’s not a workout video' : 'That’s not a valid exercise'}</h1><p>${NOTEX[r.not] || NOTEX.unclear} Please choose something else.</p><form class="exsearch">${ic('search')}<input id="xq" type="search" maxlength="150" autocomplete="off" placeholder="Type another exercise" aria-label="Type another exercise"></form><button class="btn" id="go">Check this one</button><p class="soft">Is it a video? Paste its YouTube link.</p>${linkForm}<p class="err" id="ye" role="alert" hidden></p><button class="btn quiet" id="yg">Check this video</button><button class="link" id="bk">Back to the list</button>`, 'Not a valid exercise'), go = e => { e.preventDefault(); const v = $('#xq', d).value.trim(); if (FIT.clean(v).length >= 3) newExercise(v, k, look); else $('#xq', d).focus(); }; $('.exsearch', d).onsubmit = go; $('#go', d).onclick = go; wireLink(d, k, look); } return; }
  keepOwn(o); if (!there) { toast(`${o.n} was added to your exercises`); return; }
  const min = o.d, d = show(`<div class="stamp emo" aria-hidden="true">🎉</div><h1 style="font-size:1.5rem">Congratulations! Your exercise has been added</h1>
  <div class="exmatch big">${ic(OWNICON[o.c], 'chip')}<span><b>${o.n}</b><small>${FIT.CATS[o.c][0]}</small></span></div>
  <dl class="exfacts"><div><dt>Time</dt><dd>${min} min</dd></div><div><dt>For you</dt><dd>${exKcal(o.id, min)} calories</dd></div><div><dt>Effort</dt><dd>${o.met < 2 ? 'Light' : o.met < 5 ? 'Moderate' : 'Hard'}</dd></div></dl>
  ${claimNote(o)}<button class="btn" id="ad">${look ? 'See it in full' : k === today() ? 'Add to today' : 'Add to this day'}</button>
  ${watch(o)}${o.vt && !o.yt ? `<section><h2>Have the link?</h2><p class="soft">Paste it so the Watch button opens this exact video.</p>${linkForm}<p class="err" id="ye" role="alert" hidden></p><button class="btn quiet" id="yg">Save the link</button></section>` : ''}<section><h2>Step by step</h2><ol class="tips nums">${o.how.map(s => `<li>${s}</li>`).join('')}</ol></section>${factsOf(o)}<section><h2>Tips</h2><ul class="tips">${o.tips.map(s => `<li>${s}</li>`).join('')}</ul></section>${srcOf(o)}<button class="link" id="bk">Back to the list</button>`, 'Exercise added'); confetti(d); if (o.vt && !o.yt) wireLink(d, k, look); $('#ad', d).onclick = () => useIt(o.id);
}
const factsOf = e => `<section class="facts">${e.mus ? `<p><strong>What it works.</strong> ${e.mus}.</p>` : ''}<p><strong>How it should feel.</strong> ${e.feel}</p><p><strong>What you need.</strong> ${e.need}.</p>${e.care ? `<p><strong>Be careful.</strong> ${e.care}</p>` : ''}</section>`.replace(/\.\.<\/p>/g, '.</p>');
function watch(e) { // the video itself
  return !e.yt ? '' : `<section class="ytbox"><p><strong>${e.vt}</strong>${e.by ? `<br><span class="soft">${e.by} on YouTube</span>` : ''}</p>${video(e.q, 'Watch on YouTube', e.yt)}</section>`;
}
function claimNote(e) { // why our number is lower than the title's
  const says = e.vt && FIT.claim(e.vt), real = Math.round(e.met * 3.5 * S.profile.kg / 200 * e.d); return says && says > real * 1.2 ? `<p class="claim"><strong>Why not ${fmt(says)}?</strong> That’s the title’s number, not yours. At ${S.profile.kg} kg, ${e.d} minutes at this effort burns about ${fmt(real)}. We count that, so you don’t eat back calories you didn’t burn.</p>` : '';
}
const srcOf = e => e.mine || e.src ? `<p class="soft small">${e.src ? `Looked up online: <a href="${e.src.u}" target="_blank" rel="noopener">${e.src.t}</a>. ` : ''}${e.vt ? 'Worked out from the video’s title. We can’t watch the video, so check that it suits you. The calories are estimates.' : 'Put together by AI and compared with measured exercises, so the numbers are estimates.'}</p>` : '';
function keepOwn(o) { const { i, g, q, main, mine, ...x } = o; delete x.off; S.own = [...S.own.filter(z => z.id !== x.id), x]; useOwn(S.own); save(); }
function dropOwn(id) { const o = S.own.find(z => z.id === id); if (!o) return; o.off = true; useOwn(S.own); save(); $('#sheet').close(); render(); toast(`${o.n} removed from your list`, 'Undo', () => { delete o.off; useOwn(S.own); save(); render(); }); }
function addPick(x, min) {
  const k = today(), list = planned(k), slot = nextSlot(k);
  S.picks[k] = [...list, { x, min, slot }]; if (!save()) return; render(); toast(`${EX[x].n} added. Tick it when you’re done`, 'Undo', () => { S.picks[k] = S.picks[k].filter(e => e.slot !== slot); save(); render(); });
}
const nextSlot = k => Math.max(-1, ...planned(k).map(e => e.slot), ...doneList(k).map(e => e.slot ?? -1)) + 1;
function openPick() {
  const k = today(), kept = planned(k).filter(e => doneFor(k, e.slot)), rest = !ask(k), goal = rest ? Math.max(typical(), Math.min(dayBook(k).owe, exKcal('walk', 60))) : ask(k), left = Math.max(exKcal('walk', 10), goal - moved(k)), dn = dparse(k).toLocaleDateString('en-US', { weekday: 'long' });
  const sel = new Set(planned(k).filter(e => !doneFor(k, e.slot) && EX[e.x].met).map(e => e.x));
  const row = x => `<label class="prow">${ic(EX[x].i, 'chip')}<span>${EX[x].n}<small data-min="${x}"></small></span><input type="checkbox" value="${x}" ${sel.has(x) ? 'checked' : ''}></label>`;
  const d = sheet(`<form id="kf" class="stack"><div><h1 style="font-size:1.5rem">What do you feel like today?</h1><p class="soft">${rest ? `${S.move ? 'It’s a rest day, so this is optional.' : 'Pick anything you like.'} ${dayBook(k).owe ? `You owe ${fmt(dayBook(k).owe)}, so this session is about ${fmt(goal)}` : `A usual session burns about ${fmt(goal)}`} calories.` : `Burn about <strong>${fmt(left)}</strong> calories${moved(k) ? ' more' : ''}. Pick one, or mix a few and the time is shared.`}</p></div>
  <div class="exsearch">${ic('search')}<input id="kq" type="search" maxlength="50" autocomplete="off" placeholder="Search ${howMany() - 1} exercises" aria-label="Search exercises"></div>
  <div><h2>Cardio and sports</h2>${CARDIO.map(row).join('')}</div><div><h2>Strength</h2><p class="soft small">Twice a week helps you keep muscle.</p>${STRENGTH.map(row).join('')}</div>
  ${S.move ? `<label class="check"><input type="checkbox" id="ev"><span>Do this every ${dn}</span></label>` : ''}
  <div class="foot"><p id="ks" aria-live="polite"></p><button class="btn">Use for today</button></div></form>`, 'Choose today’s exercise');
  let out = [];
  const calc = () => {
    const xs = [...d.querySelectorAll('.prow input:checked')].map(i => i.value); out = allot(xs, left);
    d.querySelectorAll('[data-min]').forEach(s => { const x = s.dataset.min, e = out.find(o => o.x === x) || allot([x], left)[0]; s.textContent = `${e.min} min, about ${exKcal(x, e.min)} calories`; });
    const m = out.reduce((a, e) => a + e.min, 0), c = out.reduce((a, e) => a + exKcal(e.x, e.min), 0);
    $('#ks', d).innerHTML = !out.length ? '<span class="soft">Choose at least one.</span>' : `<strong>${m} minutes, about ${fmt(c)} calories.</strong> ${c >= left * .9 ? 'That covers today.' : `About ${fmt(left - c)} short. Add one more to cover today.`}${m > 90 ? ' That’s long, so consider a harder exercise for less time.' : ''}`;
    $('.btn', d).disabled = !out.length;
  };
  const sift = () => { const q = $('#kq', d).value.trim(); d.querySelectorAll('.prow').forEach(l => { const i = $('input', l), e = EX[i.value]; l.hidden = !i.checked && !(q ? FIT.match(q, e.n, e.a) : e.first || e.mine); }); }; sift();
  const f = $('#kf', d); f.oninput = e => { if (e.target.id === 'kq') sift(); else calc(); }; $('#kq', d).onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); }; calc();
  f.onsubmit = e => {
    e.preventDefault(); if (!out.length) return; let n = nextSlot(k); const ev = $('#ev', d);
    if (ev && ev.checked) S.move.week = { ...S.move.week, [dparse(k).getDay()]: out.map(o => o.x) };
    S.picks[k] = [...kept, ...out.map(o => ({ ...o, slot: n++ }))]; if (!save()) return; d.close(); render(); toast(ev && ev.checked ? `Set for today and every ${dn}` : 'Today’s exercise is set');
  };
}
function viewMove() {
  const k = today(), date = dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const safe = '<p class="soft small">Stop and get help if you have chest pain, feel faint or can’t catch your breath. Ask a doctor before starting if you have a heart condition, an injury or are pregnant.</p>';
  if (!S.move) return `<div class="pad set"><div><p class="soft">${date}</p><h1>Today’s exercise</h1><p class="soft" style="margin-top:.25rem">${moved(k) ? `💪 You burned ${fmt(moved(k))} calories today. Great job!` : 'Do what you enjoy. What you burn is added to what you can eat today.'}</p></div>${timerState() ? '<button class="btn" data-do="timer">Back to your timer</button>' : ''}<div class="today">${movesOn(k)}<button class="btn" data-do="addex" style="margin-top:1rem">Add an exercise</button></div>${badgeCard()}<section><h2>Want a plan for every day?</h2><p class="soft">Pick a style and the app works out how much to burn each day. You choose the exercise.</p><button class="btn quiet" data-do="goal">Get a weekly plan</button></section><section><h2>Exercise guide</h2><p class="soft">${howMany()} exercises with steps. You can add your own too.</p><button class="btn quiet" data-do="library">${ic('search')} Search all exercises</button></section>${safe}</div>`;
  const w = Math.floor(daysBetween(S.move.start, k) / 7), days = weekDays(k), all = days.filter(d => dayGoal(d)), dn = all.filter(d => d <= k && moved(d) >= (d < k && S.plan[d] && S.plan[d].need || dayNeed(d)) * .95).length, rest = !dayGoal(k);
  const t = timerState();
  return `<div class="pad set"><div><p class="soft">${date}</p><h1>${rest ? 'Rest day' : 'Today’s exercise'}</h1><p class="soft" style="margin-top:.25rem">${w < 3 ? `Week ${w + 1} of your plan.${S.move.style === 'str' ? '' : ' Sessions start short and reach full length in week 4.'}` : `Week ${w + 1} of your plan.`}</p></div>
  ${t ? `<button class="btn" data-do="timer">Back to your timer: ${EX[t.x].n}</button>` : ''}
  <div class="today">${burnBar(k)}${movesOn(k)}${chooser(k)}<button class="btn quiet" data-do="addex" style="margin-top:1rem">Add an exercise</button></div>
  ${badgeCard()}
  <section><h2>This week</h2><div><div class="track"><i style="width:${all.length ? dn / all.length * 100 : 0}%"></i></div><p class="soft small" style="margin-top:.375rem">${all.length ? `${dn} of ${all.length} sessions done. ${dn === all.length ? 'Full week, well done!' : losing() ? 'If you skip one, it’s added to the next days.' : 'Missed one? Just carry on with the next.'}` : 'Your first sessions start tomorrow.'}</p></div>
  <div>${days.map(d => d === k ? '' : weekDay(d)).join('')}</div></section>
  ${days[6] === k ? `<section><h2>Next week</h2><div>${weekDays(shift(k, 1)).map(weekDay).join('')}</div></section>` : ''}
  <section><h2>Did something else?</h2><p class="soft">Basketball, swimming, extra walking: it all counts.</p><button class="btn quiet" data-do="library">${ic('search')} Search all ${howMany()} exercises</button><button class="btn quiet" data-do="goal">Change my plan</button></section>${safe}</div>`;
}

function stages(x, min) { // [title, minutes, what to do]
  const e = EX[x], a = min >= 25 ? 5 : min >= 15 ? 3 : 2, b = min >= 25 ? 5 : 2;
  const w = S.move ? Math.floor(daysBetween(S.move.start, today()) / 7) : 0;
  const jog = `Jog slowly for ${w < 2 ? '1 minute, then walk for 2 minutes' : w < 4 ? '2 minutes, then walk for 2 minutes' : w < 8 ? '3 minutes, then walk for 2 minutes' : '5 minutes, then walk for 1 minute'}. Repeat until the time is up.`;
  if (min < 10) return [['Warm up', 1, e.warm], ['Main part', min - 2, e.main === 'JOG' ? jog : e.main], ['Cool down', 1, e.cool]];
  return [['Warm up', a, e.warm], [e.g === 'rest' ? 'Stretch' : 'Main part', min - a - b, e.main === 'JOG' ? jog : e.main], ['Cool down', b, e.cool]];
}
const video = (q, label, id) => `<a class="vid" href="https://www.youtube.com/${id ? 'watch?v=' + id : 'results?search_query=' + encodeURIComponent(q)}" target="_blank" rel="noopener">${ic('video')}${label}</a>`;
function openMove(k, slot, x, min) {
  const e = EX[x], d0 = slot == null ? null : doneFor(k, slot), future = k > today(), w = S.move ? Math.floor(daysBetween(S.move.start, k) / 7) : 0, sets = w < 2 ? 2 : 3;
  const body = e.moves ? `<p>Do <strong>${sets} rounds</strong> of these. Rest about 1 minute between rounds.</p><ol class="how">${e.moves.map(m => `<li><h3>${m[0]} <span class="soft">${m[1]}</span></h3><ul>${m[2].map(s => `<li>${s}</li>`).join('')}</ul>${video(m[3], 'Watch ' + m[0].toLowerCase())}</li>`).join('')}</ol>` : '<ol class="how" id="st"></ol>';
  const same = (e.g === 'cardio' ? CARDIO : e.g === 'strength' ? STRENGTH : []).filter(o => o !== x).sort((a, b) => Math.abs(EX[a].met - e.met) + (EX[a].c === e.c ? 0 : 2) - Math.abs(EX[b].met - e.met) - (EX[b].c === e.c ? 0 : 2)).slice(0, 8);
  const dn = dparse(k).toLocaleDateString('en-US', { weekday: 'long' });
  const s = sheet(`<div class="stack"><div class="mhead">${ic(e.i, 'chip xl')}<div><h1 style="font-size:1.5rem">${e.n}</h1><p class="soft small">${k === today() ? 'Today, ' : ''}${dparse(k).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p></div></div>
  <div class="field"><div class="lab">How long</div><div class="step"><button type="button" data-n="-5" aria-label="5 minutes less">−</button><output id="mm"></output><button type="button" data-n="5" aria-label="5 minutes more">+</button></div><p class="soft small" id="mk" style="margin-top:.375rem;text-align:center"></p></div>${claimNote(e)}
  <div class="mact">${future ? '' : e.moves ? '' : `<button class="btn quiet" id="go">${ic('player-play')}Start timer</button>`}${e.yt ? video(e.q, 'Watch video', e.yt) : video(e.q, 'Watch how')}</div>
  ${future ? '' : `<button class="btn" id="dn">${d0 ? 'Save changes' : 'Mark as done'}</button>`}
  <section><h2>Step by step</h2>${e.how ? `<ol class="tips nums">${e.how.map(t => `<li>${t}</li>`).join('')}</ol><h3 style="margin-top:1rem">Your ${min} minutes</h3>` : ''}${body}</section>
  ${factsOf(e)}
  <section><h2>Tips</h2><ul class="tips">${e.tips.map(t => `<li>${t}</li>`).join('')}</ul></section>
  ${slot != null && !d0 && same.length ? `<section><h2>Do something similar instead</h2><p class="soft small">${e.g === 'cardio' ? 'Each one burns about the same as today’s session.' : 'Same effort, different muscles.'}</p><div>${same.map(o => `<button class="mopen solo" data-swap="${o}">${ic(EX[o].i, 'chip')}<span>${EX[o].n}<small>${likeFor(x, min, o)} min</small></span></button>`).join('')}</div></section>` : ''}${srcOf(e)}${e.mine ? '<button class="link" id="ro">Remove from my exercises</button>' : ''}</div>`.replace(/\.\.<\/p>/g, '.</p>'), e.n);
  const upd = () => { $('#mm', s).textContent = min + ' min'; const hh = $('section h3', s); if (e.how && hh) hh.textContent = `Your ${min} minutes`; $('#mk', s).textContent = e.met ? `Burns about ${exKcal(x, min)} calories` : 'Recovery, so it isn’t counted'; const st = $('#st', s); if (st) st.innerHTML = stages(x, min).map(([t, m, h]) => `<li><h3>${t} <span class="soft">${m} min</span></h3><p>${h}</p></li>`).join(''); };
  upd();
  s.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { min = Math.max(5, Math.min(180, min + +b.dataset.n)); upd(); });
  s.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => {
    const to = b.dataset.swap, m2 = likeFor(x, min, to); S.picks[k] = planned(k).map(p => p.slot === slot ? { x: to, min: m2, slot } : p); if (!save()) return; render(); openMove(k, slot, to, m2);
    toast(`Swapped for ${k === today() ? 'today' : dn}`, S.move ? `Every ${dn}` : '', () => { S.move.week = { ...S.move.week, [dparse(k).getDay()]: planned(k).filter(p => EX[p.x].met).map(p => p.x) }; save(); render(); toast(`${EX[to].n} every ${dn}`); });
  });
  const ro = $('#ro', s); if (ro) ro.onclick = () => dropOwn(x);
  const go = $('#go', s); if (go) go.onclick = () => { setTimer({ k, slot, x, min, el: 0, t0: Date.now(), run: true }); openTimer(); };
  const dnb = $('#dn', s); if (dnb) dnb.onclick = () => { s.close(); logMove(k, slot, x, min, d0); };
}
function logMove(k, slot, x, min, old) {
  const before = earned(k), list = S.moves[k] = S.moves[k] || [], e = { id: old ? old.id : uid(), x, min, k: exKcal(x, min), slot };
  if (old) list[list.indexOf(old)] = e; else list.push(e);
  stamp(k); if (!save()) return; render(); if (EX[x].met) react('lift'); const won = Math.round(earned(k) - before);
  toast(EX[x].met ? `🔥 ${e.k} calories burned${won > 0 ? `. You can eat ${fmt(won)} more` : ''}` : `${EX[x].n} saved`);
}
function tick(k, slot, x, min, id) {
  if (!id) return logMove(k, slot, x, min);
  const list = S.moves[k], at = list.findIndex(e => e.id === id), e = list[at]; list.splice(at, 1); stamp(k); save(); render();
  toast(`${EX[x].n} removed`, 'Undo', () => { list.splice(at, 0, e); save(); render(); });
}

/* ---------- timer: based on the clock, so it stays right if the phone sleeps ---------- */
let TM = null, tmTick, lock;
function timerState() { if (!TM) try { TM = JSON.parse(localStorage.getItem('sabay.timer')); } catch (e) { TM = null; } if (TM && (!EX[TM.x] || TM.k !== today())) TM = null; return TM; }
function setTimer(t) { TM = t; try { t ? localStorage.setItem('sabay.timer', JSON.stringify(t)) : localStorage.removeItem('sabay.timer'); } catch (e) { /* timer still works while open */ } }
const elapsed = t => (t.el + (t.run ? Date.now() - t.t0 : 0)) / 1000;
async function awake(on) { try { if (on && navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); else if (lock) { lock.release(); lock = null; } } catch (e) { /* not supported */ } }
function openTimer() {
  const t = timerState(); if (!t) return; const st = stages(t.x, t.min); let last = -1;
  const s = sheet(`<div class="stack timer"><div class="mhead">${ic(EX[t.x].i, 'chip')}<h1 style="font-size:1.375rem">${EX[t.x].n}</h1></div><p class="stage" aria-live="polite"></p><p class="clock"></p><div class="track"><i></i></div><p class="hint"></p><p class="soft small left"></p>
  <button class="btn" id="pp"></button><button class="btn quiet" id="fin">Finish and save</button><button class="link" id="quit" style="text-align:center">Stop without saving</button></div>`, 'Exercise timer');
  const mmss = n => `${Math.floor(n / 60)}:${pad(Math.floor(n % 60))}`;
  const draw = () => {
    if (!s.open || !$('.clock', s)) { clearInterval(tmTick); awake(false); return; }
    let e = elapsed(t), all = t.min * 60, i = 0, acc = 0; while (i < 2 && e >= acc + st[i][1] * 60) acc += st[i++][1] * 60;
    if (i !== last) { if (last >= 0 && navigator.vibrate) navigator.vibrate([200, 100, 200]); last = i; $('.stage', s).textContent = st[i][0]; $('.hint', s).textContent = st[i][2]; }
    const over = e >= all; $('.clock', s).textContent = over ? 'Done!' : mmss(Math.ceil(acc + st[i][1] * 60 - e)); $('.track i', s).style.width = Math.min(100, e / all * 100) + '%';
    $('.left', s).textContent = over ? 'You finished the whole session.' : `${mmss(Math.ceil(all - e))} left in total`; $('#pp', s).textContent = t.run ? 'Pause' : 'Resume'; $('#pp', s).hidden = over;
  };
  $('#pp', s).onclick = () => { if (t.run) { t.el += Date.now() - t.t0; t.run = false; } else { t.t0 = Date.now(); t.run = true; } setTimer(t); awake(t.run); draw(); };
  $('#fin', s).onclick = () => { const e = elapsed(t), m = Math.min(t.min, Math.round(e / 60)); if (m < 1) { toast('Keep going for at least a minute to save it.'); return; } setTimer(null); s.close(); logMove(t.k, t.slot, t.x, m, t.slot == null ? null : doneFor(t.k, t.slot)); };
  $('#quit', s).onclick = () => { setTimer(null); s.close(); render(); };
  clearInterval(tmTick); tmTick = setInterval(draw, 500); draw(); awake(t.run);
}
