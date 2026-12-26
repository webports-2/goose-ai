import { openFile, fileCard, replyFiles } from "./viewer";
import { readFile } from "./attachments";
import { streamChat } from "./stream";
import { saveFile, loadFile, deleteFiles } from "./fileStore";

// The script from the Fruit AI design, connected to the real models.
let started = false;
export function startApp() {
if (started) return;
started = true;
const $ = (id) => document.getElementById(id);
const app = $("app"), input = $("input"), send = $("send"), chat = $("chat"), home = $("home");
const UP = '<svg class="i" aria-hidden="true"><use href="#i-send"/></svg>';
const STOP = '<svg class="i" aria-hidden="true"><use href="#i-stop"/></svg>';
const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const LOGOS = {"openai": "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzIxIiBoZWlnaHQ9IjcyMSIgdmlld0JveD0iMCAwIDcyMSA3MjEiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxnIGNsaXAtcGF0aD0idXJsKCNjbGlwMF8xXzIpIj4KPGNpcmNsZSBjeD0iMzYxIiBjeT0iMzYwIiByPSIzNjAiIGZpbGw9IndoaXRlIi8+CjxtYXNrIGlkPSJtYXNrMF8xXzIiIHN0eWxlPSJtYXNrLXR5cGU6bHVtaW5hbmNlIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIiB3aWR0aD0iNzIxIiBoZWlnaHQ9IjcyMSI+CjxwYXRoIGQ9Ik03MjAuNjA3IDAuMDk5OTc1NkgwLjYwNjkzNFY3MjAuMUg3MjAuNjA3VjAuMDk5OTc1NloiIGZpbGw9IndoaXRlIi8+CjwvbWFzaz4KPGcgbWFzaz0idXJsKCNtYXNrMF8xXzIpIj4KPG1hc2sgaWQ9Im1hc2sxXzFfMiIgc3R5bGU9Im1hc2stdHlwZTpsdW1pbmFuY2UiIG1hc2tVbml0cz0idXNlclNwYWNlT25Vc2UiIHg9IjExOCIgeT0iMTE5IiB3aWR0aD0iNDg1IiBoZWlnaHQ9IjQ4MSI+CjxwYXRoIGQ9Ik02MDIuNjk2IDExOS45NThIMTE4LjU1N1Y1OTkuNzc2SDYwMi42OTZWMTE5Ljk1OFoiIGZpbGw9IndoaXRlIi8+CjwvbWFzaz4KPGcgbWFzaz0idXJsKCNtYXNrMV8xXzIpIj4KPHBhdGggZD0iTTMwNC4yNDYgMjk0LjYxMVYyNDkuMDI4QzMwNC4yNDYgMjQ1LjE4OSAzMDUuNjg3IDI0Mi4zMDkgMzA5LjA0NCAyNDAuMzkyTDQwMC42OTIgMTg3LjYxMkM0MTMuMTY3IDE4MC40MTUgNDI4LjA0MiAxNzcuMDU4IDQ0My4zOTQgMTc3LjA1OEM1MDAuOTcxIDE3Ny4wNTggNTM3LjQ0IDIyMS42ODIgNTM3LjQ0IDI2OS4xODJDNTM3LjQ0IDI3Mi41NCA1MzcuNDQgMjc2LjM3OSA1MzYuOTU5IDI4MC4yMThMNDQxLjk1NCAyMjQuNTU4QzQzNi4xOTcgMjIxLjIwMSA0MzAuNDM3IDIyMS4yMDEgNDI0LjY4IDIyNC41NThMMzA0LjI0NiAyOTQuNjExWk01MTguMjQ1IDQ3Mi4xNDVWMzYzLjIyNEM1MTguMjQ1IDM1Ni41MDUgNTE1LjM2NCAzNTEuNzA3IDUwOS42MDggMzQ4LjM0OUwzODkuMTc0IDI3OC4yOTZMNDI4LjUxOSAyNTUuNzQzQzQzMS44NzcgMjUzLjgyNiA0MzQuNzU3IDI1My44MjYgNDM4LjExNSAyNTUuNzQzTDUyOS43NjIgMzA4LjUyM0M1NTYuMTU0IDMyMy44NzkgNTczLjkwNSAzNTYuNTA1IDU3My45MDUgMzg4LjE3MUM1NzMuOTA1IDQyNC42MzYgNTUyLjMxNSA0NTguMjI1IDUxOC4yNDUgNDcyLjE0MVY0NzIuMTQ1Wk0yNzUuOTM3IDM3Ni4xODJMMjM2LjU5MiAzNTMuMTUyQzIzMy4yMzUgMzUxLjIzNSAyMzEuNzk0IDM0OC4zNTQgMjMxLjc5NCAzNDQuNTE1VjIzOC45NTZDMjMxLjc5NCAxODcuNjE3IDI3MS4xMzkgMTQ4Ljc0OSAzMjQuNCAxNDguNzQ5QzM0NC41NTUgMTQ4Ljc0OSAzNjMuMjY0IDE1NS40NjggMzc5LjEwMiAxNjcuNDYzTDI4NC41NzggMjIyLjE2NEMyNzguODIyIDIyNS41MjEgMjc1Ljk0MiAyMzAuMzE5IDI3NS45NDIgMjM3LjAzOVYzNzYuMTg2TDI3NS45MzcgMzc2LjE4MlpNMzYwLjYyNiA0MjUuMTIyTDMwNC4yNDYgMzkzLjQ1NVYzMjYuMjgzTDM2MC42MjYgMjk0LjYxNkw0MTcuMDAyIDMyNi4yODNWMzkzLjQ1NUwzNjAuNjI2IDQyNS4xMjJaTTM5Ni44NTIgNTcwLjk4OUMzNzYuNjk4IDU3MC45ODkgMzU3Ljk4OSA1NjQuMjcgMzQyLjE1MSA1NTIuMjc2TDQzNi42NzQgNDk3LjU3NEM0NDIuNDMxIDQ5NC4yMTcgNDQ1LjMxMSA0ODkuNDE5IDQ0NS4zMTEgNDgyLjY5OVYzNDMuNTUyTDQ4NS4xMzggMzY2LjU4MkM0ODguNDk1IDM2OC40OTkgNDg5LjkzNiAzNzEuMzc5IDQ4OS45MzYgMzc1LjIxOVY0ODAuNzc4QzQ4OS45MzYgNTMyLjExNyA0NTAuMTA5IDU3MC45ODUgMzk2Ljg1MiA1NzAuOTg1VjU3MC45ODlaTTI4My4xMzQgNDYzLjk5TDE5MS40ODYgNDExLjIxMUMxNjUuMDk0IDM5NS44NTQgMTQ3LjM0MyAzNjMuMjI5IDE0Ny4zNDMgMzMxLjU2MkMxNDcuMzQzIDI5NC42MTYgMTY5LjQxNSAyNjEuNTA5IDIwMy40OCAyNDcuNTkzVjM1Ni45OTFDMjAzLjQ4IDM2My43MSAyMDYuMzYxIDM2OC41MDggMjEyLjExNyAzNzEuODY2TDMzMi4wNzQgNDQxLjQzN0wyOTIuNzI5IDQ2My45OUMyODkuMzcyIDQ2NS45MDcgMjg2LjQ5MSA0NjUuOTA3IDI4My4xMzQgNDYzLjk5Wk0yNzcuODU5IDU0Mi42OEMyMjMuNjM5IDU0Mi42OCAxODMuODEzIDUwMS44OTUgMTgzLjgxMyA0NTEuNTE0QzE4My44MTMgNDQ3LjY3NSAxODQuMjk0IDQ0My44MzYgMTg0Ljc3MSA0MzkuOTk3TDI3OS4yOTUgNDk0LjY5OEMyODUuMDUxIDQ5OC4wNTYgMjkwLjgxMiA0OTguMDU2IDI5Ni41NjggNDk0LjY5OEw0MTcuMDAyIDQyNS4xMjdWNDcwLjcxQzQxNy4wMDIgNDc0LjU0OSA0MTUuNTYyIDQ3Ny40MjkgNDEyLjIwNCA0NzkuMzQ2TDMyMC41NTcgNTMyLjEyNkMzMDguMDgxIDUzOS4zMjMgMjkzLjIwNiA1NDIuNjggMjc3Ljg1NCA1NDIuNjhIMjc3Ljg1OVpNMzk2Ljg1MiA1OTkuNzc2QzQ1NC45MTEgNTk5Ljc3NiA1MDMuMzcgNTU4LjUxMyA1MTQuNDEgNTAzLjgxMkM1NjguMTQ5IDQ4OS44OTYgNjAyLjY5NiA0MzkuNTE1IDYwMi42OTYgMzg4LjE3NkM2MDIuNjk2IDM1NC41ODcgNTg4LjMwMyAzMjEuOTYyIDU2Mi4zOTIgMjk4LjQ1QzU2NC43OTEgMjg4LjM3MyA1NjYuMjMxIDI3OC4yOTYgNTY2LjIzMSAyNjguMjI0QzU2Ni4yMzEgMTk5LjYxMSA1MTAuNTcxIDE0OC4yNjcgNDQ2LjI3NCAxNDguMjY3QzQzMy4zMjIgMTQ4LjI2NyA0MjAuODQ2IDE1MC4xODQgNDA4LjM3IDE1NC41MDVDMzg2Ljc3NSAxMzMuMzkyIDM1Ny4wMjYgMTE5Ljk1OCAzMjQuNCAxMTkuOTU4QzI2Ni4zNDIgMTE5Ljk1OCAyMTcuODgzIDE2MS4yMiAyMDYuODQzIDIxNS45MjFDMTUzLjEwNCAyMjkuODM3IDExOC41NTcgMjgwLjIxOCAxMTguNTU3IDMzMS41NTdDMTE4LjU1NyAzNjUuMTQ2IDEzMi45NSAzOTcuNzcxIDE1OC44NjEgNDIxLjI4M0MxNTYuNDYyIDQzMS4zNiAxNTUuMDIyIDQ0MS40MzcgMTU1LjAyMiA0NTEuNTFDMTU1LjAyMiA1MjAuMTIzIDIxMC42ODIgNTcxLjQ2NiAyNzQuOTc4IDU3MS40NjZDMjg3LjkzMSA1NzEuNDY2IDMwMC40MDcgNTY5LjU0OSAzMTIuODgzIDU2NS4yMjhDMzM0LjQ3MyA1ODYuMzQxIDM2NC4yMjIgNTk5Ljc3NiAzOTYuODUyIDU5OS43NzZaIiBmaWxsPSJibGFjayIvPgo8L2c+CjwvZz4KPC9nPgo8ZGVmcz4KPGNsaXBQYXRoIGlkPSJjbGlwMF8xXzIiPgo8cmVjdCB3aWR0aD0iNzIxIiBoZWlnaHQ9IjcyMSIgZmlsbD0id2hpdGUiLz4KPC9jbGlwUGF0aD4KPC9kZWZzPgo8L3N2Zz4K", "zai": "data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0idXRmLTgiPz4KPCEtLSBHZW5lcmF0b3I6IEFkb2JlIElsbHVzdHJhdG9yIDI1LjMuMSwgU1ZHIEV4cG9ydCBQbHVnLUluIC4gU1ZHIFZlcnNpb246IDYuMDAgQnVpbGQgMCkgIC0tPgo8c3ZnIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIgeD0iMHB4IiB5PSIwcHgiCgkgdmlld0JveD0iMCAwIDMwIDMwIiBzdHlsZT0iZW5hYmxlLWJhY2tncm91bmQ6bmV3IDAgMCAzMCAzMDsiIHhtbDpzcGFjZT0icHJlc2VydmUiPgo8c3R5bGUgdHlwZT0idGV4dC9jc3MiPgoJLnN0MHtvcGFjaXR5OjAuMztmaWxsOiNFMkU0RTc7fQoJLnN0MXtvcGFjaXR5OjAuODtmaWxsOiNFMkU0RTc7c3Ryb2tlOiNGRkZGRkY7c3Ryb2tlLXdpZHRoOjU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MntmaWxsOnVybCgjU1ZHSURfMV8pO30KCS5zdDN7ZmlsbDpub25lO3N0cm9rZTojRTBFNEU5O3N0cm9rZS13aWR0aDowLjI1O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDR7ZmlsbDpub25lO30KCS5zdDV7ZmlsbDojOURBMUE1O30KCS5zdDZ7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDpub25lO30KCS5zdDd7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDojREZFMkU3O30KCS5zdDh7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDojQ0RENERBO30KCS5zdDl7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDojQjNCQ0M3O30KCS5zdDEwe2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6IzlEQUFCNzt9Cgkuc3QxMXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOiM4Njk4QTg7fQoJLnN0MTJ7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDp1cmwoI1NWR0lEXzJfKTt9Cgkuc3QxM3tmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfM18pO30KCS5zdDE0e2ZpbGw6IzFGNjNFQzt9Cgkuc3QxNXtmaWxsOiMyRDJEMkQ7fQoJLnN0MTZ7ZmlsbDpub25lO3N0cm9rZTojRTBFNEU5O3N0cm9rZS13aWR0aDowLjU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTd7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDp1cmwoI1NWR0lEXzRfKTt9Cgkuc3QxOHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNV8pO30KCS5zdDE5e2ZpbGw6bm9uZTtzdHJva2U6IzY3NzM4MDtzdHJva2Utd2lkdGg6MC41O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDIwe2ZpbGw6bm9uZTtzdHJva2U6dXJsKCNTVkdJRF82Xyk7c3Ryb2tlLXdpZHRoOjI7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MjF7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDp1cmwoI1NWR0lEXzdfKTt9Cgkuc3QyMntmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfOF8pO30KCS5zdDIze2ZpbGw6I0ZGRkZGRjt9Cgkuc3QyNHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOiMyRDJEMkQ7fQoJLnN0MjV7Y2xpcC1wYXRoOnVybCgjU1ZHSURfMTBfKTt9Cgkuc3QyNntjbGlwLXBhdGg6dXJsKCNTVkdJRF8xMl8pO30KCS5zdDI3e2ZpbGw6dXJsKCNTVkdJRF8xM18pO30KCS5zdDI4e2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6dXJsKCNTVkdJRF8xNF8pO30KCS5zdDI5e2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6dXJsKCNTVkdJRF8xNV8pO30KCS5zdDMwe2NsaXAtcGF0aDp1cmwoI1NWR0lEXzE3Xyk7fQoJLnN0MzF7Y2xpcC1wYXRoOnVybCgjU1ZHSURfMTlfKTt9Cgkuc3QzMntmaWxsOnVybCgjU1ZHSURfMjBfKTt9Cgkuc3QzM3tmaWxsOm5vbmU7c3Ryb2tlOnVybCgjU1ZHSURfMjFfKTtzdHJva2Utd2lkdGg6MjtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QzNHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfMjJfKTt9Cgkuc3QzNXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfMjNfKTt9Cgkuc3QzNntjbGlwLXBhdGg6dXJsKCNTVkdJRF8yNV8pO30KCS5zdDM3e2NsaXAtcGF0aDp1cmwoI1NWR0lEXzI3Xyk7fQoJLnN0Mzh7ZmlsbDp1cmwoI1NWR0lEXzI4Xyk7fQoJLnN0Mzl7Y2xpcC1wYXRoOnVybCgjU1ZHSURfMzBfKTt9Cgkuc3Q0MHtjbGlwLXBhdGg6dXJsKCNTVkdJRF8zMl8pO30KCS5zdDQxe2ZpbGw6dXJsKCNTVkdJRF8zM18pO30KCS5zdDQye2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6IzEyNkVGNjt9Cgkuc3Q0M3tmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOiNGRkZGRkY7fQoJLnN0NDR7Y2xpcC1wYXRoOnVybCgjU1ZHSURfMzVfKTt9Cgkuc3Q0NXtjbGlwLXBhdGg6dXJsKCNTVkdJRF8zN18pO30KCS5zdDQ2e2ZpbGw6dXJsKCNTVkdJRF8zOF8pO30KCS5zdDQ3e2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6IzlEQTFBNTt9Cgkuc3Q0OHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfMzlfKTt9Cgkuc3Q0OXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDBfKTt9Cgkuc3Q1MHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDFfKTt9Cgkuc3Q1MXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDJfKTt9Cgkuc3Q1MntmaWxsOm5vbmU7c3Ryb2tlOnVybCgjU1ZHSURfNDNfKTtzdHJva2Utd2lkdGg6MjtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3Q1M3tmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOm5vbmU7c3Ryb2tlOiNFMEU0RTk7c3Ryb2tlLXdpZHRoOjAuNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3Q1NHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDRfKTt9Cgkuc3Q1NXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDVfKTt9Cgkuc3Q1NntmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDZfKTt9Cgkuc3Q1N3tmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDdfKTt9Cgkuc3Q1OHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDhfKTt9Cgkuc3Q1OXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNDlfKTt9Cgkuc3Q2MHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNTBfKTt9Cgkuc3Q2MXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNTFfKTt9Cgkuc3Q2MntmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNTJfKTt9Cgkuc3Q2M3tmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfNTNfKTt9Cgkuc3Q2NHtjbGlwLXBhdGg6dXJsKCNTVkdJRF81NV8pO30KCS5zdDY1e2NsaXAtcGF0aDp1cmwoI1NWR0lEXzU3Xyk7fQoJLnN0NjZ7ZmlsbDp1cmwoI1NWR0lEXzU4Xyk7fQoJLnN0Njd7Y2xpcC1wYXRoOnVybCgjU1ZHSURfNjBfKTt9Cgkuc3Q2OHtjbGlwLXBhdGg6dXJsKCNTVkdJRF82Ml8pO30KCS5zdDY5e2ZpbGw6dXJsKCNTVkdJRF82M18pO30KCS5zdDcwe2ZpbGw6bm9uZTtzdHJva2U6dXJsKCNTVkdJRF82NF8pO3N0cm9rZS13aWR0aDoyO3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDcxe2NsaXAtcGF0aDp1cmwoI1NWR0lEXzY2Xyk7fQoJLnN0NzJ7Y2xpcC1wYXRoOnVybCgjU1ZHSURfNjhfKTt9Cgkuc3Q3M3tmaWxsOnVybCgjU1ZHSURfNjlfKTt9Cgkuc3Q3NHtjbGlwLXBhdGg6dXJsKCNTVkdJRF83MV8pO30KCS5zdDc1e2NsaXAtcGF0aDp1cmwoI1NWR0lEXzczXyk7fQoJLnN0NzZ7ZmlsbDp1cmwoI1NWR0lEXzc0Xyk7fQoJLnN0Nzd7Y2xpcC1wYXRoOnVybCgjU1ZHSURfNzZfKTt9Cgkuc3Q3OHtjbGlwLXBhdGg6dXJsKCNTVkdJRF83OF8pO30KCS5zdDc5e2ZpbGw6dXJsKCNTVkdJRF83OV8pO30KCS5zdDgwe2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6dXJsKCNTVkdJRF84MF8pO30KCS5zdDgxe2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6dXJsKCNTVkdJRF84MV8pO30KCS5zdDgye2NsaXAtcGF0aDp1cmwoI1NWR0lEXzgzXyk7fQoJLnN0ODN7Y2xpcC1wYXRoOnVybCgjU1ZHSURfODVfKTt9Cgkuc3Q4NHtmaWxsOnVybCgjU1ZHSURfODZfKTt9Cgkuc3Q4NXtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfODdfKTt9Cgkuc3Q4NntmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOnVybCgjU1ZHSURfODhfKTt9Cgkuc3Q4N3tjbGlwLXBhdGg6dXJsKCNTVkdJRF85MF8pO30KCS5zdDg4e2NsaXAtcGF0aDp1cmwoI1NWR0lEXzkyXyk7fQoJLnN0ODl7ZmlsbDp1cmwoI1NWR0lEXzkzXyk7fQoJLnN0OTB7ZmlsbDpub25lO3N0cm9rZTp1cmwoI1NWR0lEXzk0Xyk7c3Ryb2tlLXdpZHRoOjI7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0OTF7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDp1cmwoI1NWR0lEXzk1Xyk7fQoJLnN0OTJ7ZmlsbC1ydWxlOmV2ZW5vZGQ7Y2xpcC1ydWxlOmV2ZW5vZGQ7ZmlsbDp1cmwoI1NWR0lEXzk2Xyk7fQoJLnN0OTN7Y2xpcC1wYXRoOnVybCgjU1ZHSURfOThfKTt9Cgkuc3Q5NHtjbGlwLXBhdGg6dXJsKCNTVkdJRF8xMDBfKTt9Cgkuc3Q5NXtmaWxsOnVybCgjU1ZHSURfMTAxXyk7fQoJLnN0OTZ7Y2xpcC1wYXRoOnVybCgjU1ZHSURfMTAzXyk7fQoJLnN0OTd7Y2xpcC1wYXRoOnVybCgjU1ZHSURfMTA1Xyk7fQoJLnN0OTh7ZmlsbDp1cmwoI1NWR0lEXzEwNl8pO30KCS5zdDk5e2NsaXAtcGF0aDp1cmwoI1NWR0lEXzEwOF8pO30KCS5zdDEwMHtjbGlwLXBhdGg6dXJsKCNTVkdJRF8xMTBfKTt9Cgkuc3QxMDF7ZmlsbDp1cmwoI1NWR0lEXzExMV8pO30KCS5zdDEwMntmaWxsOiNGRkZGRkY7c3Ryb2tlOiNCM0JDQzc7c3Ryb2tlLXdpZHRoOjAuMjc1O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDEwM3tjbGlwLXBhdGg6dXJsKCNTVkdJRF8xMTNfKTt9Cgkuc3QxMDR7ZmlsbDojRkREMTM4O30KCS5zdDEwNXtmaWxsOiNGQ0E2MkY7fQoJLnN0MTA2e2ZpbGw6I0ZCNzkyNzt9Cgkuc3QxMDd7ZmlsbDojRjQ0QjIyO30KCS5zdDEwOHtmaWxsOiNEODE5MTU7fQoJLnN0MTA5e2ZpbGw6IzJEMkQyRDtzdHJva2U6I0ZGRkZGRjtzdHJva2Utd2lkdGg6MC4zMzU0O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDExMHtmaWxsOm5vbmU7c3Ryb2tlOiM2NTcyN0Y7c3Ryb2tlLXdpZHRoOjI7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTExe2ZpbGw6bm9uZTtzdHJva2U6IzY1NzI3RjtzdHJva2Utd2lkdGg6MC43NTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxMTJ7ZmlsbDp1cmwoI1NWR0lEXzExNF8pO30KCS5zdDExM3tmaWxsOiNEMDZDNTA7fQoJLnN0MTE0e2ZpbGw6IzJEMkQyRDtzdHJva2U6I0IzQkNDNztzdHJva2Utd2lkdGg6MC4yNzU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTE1e29wYWNpdHk6MC4yO30KCS5zdDExNntmaWxsOm5vbmU7c3Ryb2tlOiM2NzczODA7c3Ryb2tlLXdpZHRoOjAuMzU2NDtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxMTd7ZmlsbDpub25lO3N0cm9rZTojNjc3MzgwO3N0cm9rZS13aWR0aDowLjM1NjQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheToxLjAyMTIsMS4wMjEyO30KCS5zdDExOHtmaWxsOm5vbmU7c3Ryb2tlOiM2NzczODA7c3Ryb2tlLXdpZHRoOjAuMzU2NDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5OjEuMDIwNSwxLjAyMDU7fQoJLnN0MTE5e29wYWNpdHk6MC4yO2ZpbGw6bm9uZTt9Cgkuc3QxMjB7ZmlsbDpub25lO3N0cm9rZTojNjc3MzgwO3N0cm9rZS13aWR0aDowLjM2ODk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTIxe2ZpbGw6bm9uZTtzdHJva2U6IzY3NzM4MDtzdHJva2Utd2lkdGg6MC4zNjg5O3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6MS4wNTA5LDEuMDUwOTt9Cgkuc3QxMjJ7b3BhY2l0eTowLjM7ZmlsbDojMUY2M0VDO30KCS5zdDEyM3tmaWxsOiMyRDJEMkQ7c3Ryb2tlOiNGRkZGRkY7c3Ryb2tlLXdpZHRoOjAuMzE2MjtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxMjR7ZmlsbDojRkZGRkZGO3N0cm9rZTojQjNCQ0M3O3N0cm9rZS13aWR0aDowLjMxNjI7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTI1e2NsaXAtcGF0aDp1cmwoI1NWR0lEXzExOF8pO30KCS5zdDEyNntmaWxsOnVybCgjU1ZHSURfMTE5Xyk7fQoJLnN0MTI3e2ZpbGw6bm9uZTtzdHJva2U6I0RGRTJFNztzdHJva2Utd2lkdGg6MC43NTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxMjh7ZmlsbDojOURBMUE1O3N0cm9rZTojRkZGRkZGO3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDEyOXtmaWxsOnVybCgjU1ZHSURfMTIwXyk7fQoJLnN0MTMwe2ZpbGw6bm9uZTtzdHJva2U6IzY3NzM4MDtzdHJva2Utd2lkdGg6MC43NTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxMzF7b3BhY2l0eTowLjQ7fQoJLnN0MTMye2NsaXAtcGF0aDp1cmwoI1NWR0lEXzEyMl8pO30KCS5zdDEzM3tjbGlwLXBhdGg6dXJsKCNTVkdJRF8xMjRfKTt9Cgkuc3QxMzR7ZmlsbDp1cmwoI1NWR0lEXzEyNV8pO30KCS5zdDEzNXtmaWxsOm5vbmU7c3Ryb2tlOiM4MzkyQTM7c3Ryb2tlLXdpZHRoOjAuMzU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTM2e2ZpbGw6bm9uZTtzdHJva2U6IzgzOTJBMztzdHJva2Utd2lkdGg6MC4zNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5OjAuOTk1MSwwLjk5NTE7fQoJLnN0MTM3e2ZpbGw6bm9uZTtzdHJva2U6IzgzOTJBMztzdHJva2Utd2lkdGg6MC4zNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5OjEuMDA0LDEuMDA0O30KCS5zdDEzOHtmaWxsOm5vbmU7c3Ryb2tlOnVybCgjU1ZHSURfMTI2Xyk7c3Ryb2tlLXdpZHRoOjEuNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxMzl7ZmlsbDp1cmwoI1NWR0lEXzEyN18pO30KCS5zdDE0MHtmaWxsOm5vbmU7c3Ryb2tlOiNEREUwRTQ7c3Ryb2tlLXdpZHRoOjAuMzU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTQxe2ZpbGw6IzJEMkQyRDtzdHJva2U6I0E5QjNCRTtzdHJva2Utd2lkdGg6MC4yNzU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTQye2ZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO2ZpbGw6IzEyNkVGNDt9Cgkuc3QxNDN7ZmlsbDojRkZGRkZGO3N0cm9rZTojQjFCQUM0O3N0cm9rZS13aWR0aDowLjI3NTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxNDR7ZmlsbDojQ0U2QzUwO30KCS5zdDE0NXtmaWxsOiM1QjVCNUI7fQoJLnN0MTQ2e2ZpbGw6IzgzOTJBMzt9Cgkuc3QxNDd7ZmlsbDpub25lO3N0cm9rZTp1cmwoI1NWR0lEXzEyOF8pO3N0cm9rZS13aWR0aDoxLjU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTQ4e2ZpbGw6dXJsKCNTVkdJRF8xMjlfKTt9Cgkuc3QxNDl7ZmlsbDpub25lO3N0cm9rZTojQjVCREM0O3N0cm9rZS13aWR0aDowLjc7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTUwe29wYWNpdHk6MC42O2ZpbGw6bm9uZTtzdHJva2U6Izc4ODM4RTtzdHJva2Utd2lkdGg6MC4zNTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxNTF7b3BhY2l0eTowLjI7ZmlsbDpub25lO3N0cm9rZTojODM5MkEzO3N0cm9rZS13aWR0aDowLjM1O3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6MSwxO30KCS5zdDE1MntmaWxsOm5vbmU7c3Ryb2tlOiNEREUwRTQ7c3Ryb2tlLXdpZHRoOjAuNzU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTUze2ZpbGw6bm9uZTtzdHJva2U6IzgzOTJBMztzdHJva2Utd2lkdGg6MC41O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDE1NHtvcGFjaXR5OjAuMjtmaWxsOm5vbmU7c3Ryb2tlOiM2NzczODA7c3Ryb2tlLXdpZHRoOjAuMzU2NDtzdHJva2UtbWl0ZXJsaW1pdDoxMDtzdHJva2UtZGFzaGFycmF5OjEuMDE4MiwxLjAxODI7fQoJLnN0MTU1e2ZpbGw6bm9uZTtzdHJva2U6I0RERTBFNDtzdHJva2Utd2lkdGg6MC43NjU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTU2e2ZpbGw6dXJsKCNTVkdJRF8xMzBfKTt9Cgkuc3QxNTd7ZmlsbDp1cmwoI1NWR0lEXzEzMV8pO30KCS5zdDE1OHtmaWxsOiNCMUJBQzQ7fQoJLnN0MTU5e2ZpbGw6I0NCRDFEODt9Cgkuc3QxNjB7ZmlsbDojMEIxQjJCO30KCS5zdDE2MXtmaWxsOiM5MUQxMTk7fQoJLnN0MTYye29wYWNpdHk6MC43O30KCS5zdDE2M3tmaWxsOiNGRkZGRkY7c3Ryb2tlOiMwMDAwMDA7c3Ryb2tlLXdpZHRoOjAuNDQxODtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxNjR7ZmlsbDpub25lO3N0cm9rZTojOTM5Q0FBO3N0cm9rZS13aWR0aDowLjIyMDk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTY1e2ZpbGw6bm9uZTtzdHJva2U6I0ZGRkZGRjtzdHJva2Utd2lkdGg6My4wOTI0O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDE2NntmaWxsOnVybCgjU1ZHSURfMTMyXyk7fQoJLnN0MTY3e2ZpbGw6bm9uZTtzdHJva2U6dXJsKCNTVkdJRF8xMzNfKTtzdHJva2Utd2lkdGg6MS43MTQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTY4e2ZpbGw6dXJsKCNTVkdJRF8xMzRfKTt9Cgkuc3QxNjl7ZmlsbDp1cmwoI1NWR0lEXzEzNV8pO30KCS5zdDE3MHtmaWxsOnVybCgjU1ZHSURfMTM2Xyk7fQoJLnN0MTcxe2ZpbGw6dXJsKCNTVkdJRF8xMzdfKTt9Cgkuc3QxNzJ7ZmlsbDp1cmwoI1NWR0lEXzEzOF8pO30KCS5zdDE3M3tmaWxsOnVybCgjU1ZHSURfMTM5Xyk7fQoJLnN0MTc0e2ZpbGw6dXJsKCNTVkdJRF8xNDBfKTt9Cgkuc3QxNzV7ZmlsbDp1cmwoI1NWR0lEXzE0MV8pO30KCS5zdDE3NntmaWxsOnVybCgjU1ZHSURfMTQyXyk7fQoJLnN0MTc3e2ZpbGw6dXJsKCNTVkdJRF8xNDNfKTt9Cgkuc3QxNzh7ZmlsbDp1cmwoI1NWR0lEXzE0NF8pO30KCS5zdDE3OXtmaWxsOm5vbmU7c3Ryb2tlOiMxRjYzRUM7c3Ryb2tlLXdpZHRoOjQ7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTgwe2ZpbGw6bm9uZTtzdHJva2U6IzBCMUIyQjtzdHJva2Utd2lkdGg6NDtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxODF7ZmlsbDpub25lO3N0cm9rZTojNjc3MzgwO3N0cm9rZS13aWR0aDowLjM5ODk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTgye2ZpbGw6bm9uZTtzdHJva2U6IzY3NzM4MDtzdHJva2Utd2lkdGg6MC4zOTg5O3N0cm9rZS1taXRlcmxpbWl0OjEwO3N0cm9rZS1kYXNoYXJyYXk6MS4xNCwxLjE0O30KCS5zdDE4M3tmaWxsOiMyNTdBRjE7fQoJLnN0MTg0e29wYWNpdHk6MC4zO2ZpbGw6I0ZGRkZGRjt9Cgkuc3QxODV7ZmlsbDpub25lO3N0cm9rZTojOThBNUIyO3N0cm9rZS13aWR0aDo0O3N0cm9rZS1taXRlcmxpbWl0OjEwO30KCS5zdDE4NntmaWxsOm5vbmU7c3Ryb2tlOiM2NTcyN0Y7c3Ryb2tlLXdpZHRoOjAuMzk4OTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxODd7ZmlsbDpub25lO3N0cm9rZTojNjU3MjdGO3N0cm9rZS13aWR0aDowLjM5ODk7c3Ryb2tlLW1pdGVybGltaXQ6MTA7c3Ryb2tlLWRhc2hhcnJheToxLjE0LDEuMTQ7fQoJLnN0MTg4e2ZpbGw6bm9uZTtzdHJva2U6I0REREZFNDtzdHJva2Utd2lkdGg6MC43NTtzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cgkuc3QxODl7ZmlsbDojOUE5RUEyO30KCS5zdDE5MHtmaWxsLXJ1bGU6ZXZlbm9kZDtjbGlwLXJ1bGU6ZXZlbm9kZDtmaWxsOiMzMjY3QUM7fQoJLnN0MTkxe2ZpbGw6I0ZGRkZGRjtzdHJva2U6I0FGQjhDMztzdHJva2Utd2lkdGg6MC4yNzU7c3Ryb2tlLW1pdGVybGltaXQ6MTA7fQoJLnN0MTkye2ZpbGw6I0M1Njk0RTt9Cgkuc3QxOTN7ZmlsbDojODE5MkEyO30KCS5zdDE5NHtmaWxsOiMyRDJEMkQ7c3Ryb2tlOiNGRkZGRkY7c3Ryb2tlLXdpZHRoOjAuNjMxNztzdHJva2UtbWl0ZXJsaW1pdDoxMDt9Cjwvc3R5bGU+CjxnIGlkPSLlm77lsYJfMiI+CjwvZz4KPGcgaWQ9IuWbvuWxgl8xIj4KCTxwYXRoIGNsYXNzPSJzdDE1IiBkPSJNMjQuNTEsMjguNTFINS40OWMtMi4yMSwwLTQtMS43OS00LTRWNS40OWMwLTIuMjEsMS43OS00LDQtNGgxOS4wM2MyLjIxLDAsNCwxLjc5LDQsNHYxOS4wMwoJCUMyOC41MSwyNi43MiwyNi43MiwyOC41MSwyNC41MSwyOC41MXoiLz4KCTxnPgoJCTxnPgoJCQk8Zz4KCQkJCTxnPgoJCQkJCTxwYXRoIGNsYXNzPSJzdDIzIiBkPSJNMTUuNDcsNy4xbC0xLjMsMS44NWMtMC4yLDAuMjktMC41NCwwLjQ3LTAuOSwwLjQ3aC03LjFWNy4wOUM2LjE2LDcuMSwxNS40Nyw3LjEsMTUuNDcsNy4xeiIvPgoJCQkJCTxwb2x5Z29uIGNsYXNzPSJzdDIzIiBwb2ludHM9IjI0LjMsNy4xIDEzLjE0LDIyLjkxIDUuNywyMi45MSAxNi44Niw3LjEgCQkJCQkiLz4KCQkJCQk8cGF0aCBjbGFzcz0ic3QyMyIgZD0iTTE0LjUzLDIyLjkxbDEuMzEtMS44NmMwLjItMC4yOSwwLjU0LTAuNDcsMC45LTAuNDdoNy4wOXYyLjMzSDE0LjUzeiIvPgoJCQkJPC9nPgoJCQk8L2c+CgkJPC9nPgoJPC9nPgo8L2c+Cjwvc3ZnPgo=", "gemma": "data:image/webp;base64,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", "meta": "data:image/webp;base64,UklGRlQFAABXRUJQVlA4WAoAAAAQAAAALwAAGgAAQUxQSNkCAAAB8HTbtmnb2raLL721cWzbthWyT8i2bdu2bdu2bds2rmvM0VEDo6+5ImICGDkYE65z0mXn7Do3wek7Y656wmVnbD4lZow+BN/haxVJ3U1z4ICz7GsqKvrtsHGxUQUmvE0lt20bi/5YlyY4eyRlqcSs52bARhEY71HFmCSVGIt2ZkwOVJe7d57+UrnVu9MRhjOuVJdLfvPmp/9Rzllbs406vb2cMe6m36rVI2MShnG2VMr6eQMLzHW3Utbv+/wkPTMZIRhzfKyBDsOHCEz5pZL+WBo3g7OUSlbUh9PQQBiDJf6W/pwHG8k5XDFrK8YM4MaVSiUqLkdDv+FgDXTBEIFJPlPUAxh9Y/yXlZOuw6kGJv1U+nVGrOZsoFS0Cl6hYXkp6+e5sAoNR2igXfCRblSnlxpCzTlFqSTdNpKxQMx6AKsEJv1CnQ6joWosn5WLsjbEK4HmZenHabGes5RK0dJYJTDeq8r/+09ZH01K6NFwgToth9e2VdQ3kxIqzlEa6PhDlZKOxyvODuq0a63hJA30JDVj8f+k76cZ/2Ml/bswVltenU6nqV2nVjfQAAT8MQ20F2yknHQPoWfMo6gbas49anVOzdldnd4YD+MepaQt8crM/xbdg/eMB9Xq1Iox169KWg83Fvufsr6altCb4U/p/ppzt1qd2wsh3K+B7iWAc5Ji0hVYb5b/iu6sNVyuVvfgMAYHKOq/xTAITPaRctZ6NBhLKepimp6zj6J+mZ7GWbMrUcfgAM66ve/nwsfgEA20F94zllLJunYMWO8vRb00LqGHc4li1rtzwyI/KWmZWsCeVyr68NrnU0n6ezGMamDSd5Wy/rzzzj+V9NoYhB7OWkopS8oxazOcEY3FfldMRSo5akucunGCchy0bVTZBWdIZ/nflAZt2yVdSWDkwK6/qqjo0zVxhnbmfVJFRe0pYw6FMdUWp1x44noT4IzS8GUPPe/sPebGAn0AVlA4IFQCAAAwDACdASowABsAPoEykEelIyGhNUwAoBAJbACdMoRwN5h+RXsCUV+5YrvzZ/hfuA7QG2A5jD/Y/3L3I7wd+yvsAfs56afsRfuN6TzRBWyywNL0y9u2vQAJkKplAlGmfdTgWY6Efd4GEQQgAP7w3Twx3vSGvMRH6KMfz5ijuTSAvc66NwREAMxoo5wBUIuzlDzCPfNNvLV87ST0IggCH1/dJ/vjwxetCjudwXiAJq7h9kFrOd3t42Wn8Hjz4u/GtTaBDkKHywRF+zpwToqP668gRJZbUWSVB+NCv4mZR0oV/r5cdlpLQBo7xifzfzVWHeO5XTzahhVNSe4AeU60WSrQML8SO90cYZwCUQNfjppBQYbQ5iGzdHz8XoO3sLJx4WIJXV/2R+52RO9Fk0f0p9g1n4jtyjHxgQLcWA55eFEv85FxYrvaZOWHywdurLyKTxNCnm171fyTUVw9EvSqzAe90w8hmMM7WYbn1YsOXhg9075uRVibcUvii0X9H7chYfpOAKIEcYK0CvPc+xLfWAmdrtU97No6F4NXx08TcccQSpoznJW4G0717iDornZaZJeLzUYJhr88PVn9aa3mYedHBqV9yW4mBuDYKpD0e4vv6Zt3WjgxT0g2gYdFZlOgRB+BTbI11pb3l/b67gB9Fv/qZT9bH34l26QgQrHel4i4fgCf/LZU+UDhzp2wE+FUkVxtBQecVYI3Iz/Oabs43NupTDv53W8f5QafDVoperfZSFQkrP46HugYYqUnjSA7iRlFh1b/v//8pY3zXfZ3G9zkdM+AAA=="};
const MODELS = [
  { id: "@cf/openai/gpt-oss-20b", name: "GPT‑OSS 20B", logo: "openai", desc: "OpenAI" },
  { id: "@cf/zai-org/glm-4.7-flash", name: "GLM-4.7-Flash", logo: "zai", desc: "Z.ai" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", name: "Llama 3.3 70B", logo: "meta", desc: "Meta" },
  { id: "@cf/google/gemma-4-26b-a4b-it", name: "Gemma 4 26B", logo: "gemma", desc: "Google · can see images" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", name: "claude-opus-5.6", logo: "Anthropic", desc: "Anthropic" },
];
const phone = matchMedia("(max-width:760px)");
let chats = [], current = null, files = [], timer = null, ctl = null, m = 0;
const logo = (k) => `<img class="logo" src="${LOGOS[k]}" alt="">`;

if (phone.matches) app.classList.add("closed");
send.innerHTML = UP;

// Your logo, plus the chat bubble it turns into.
function mark(size) {
  const t = document.createElement("template");
  const star = "M18 1Q18 6 23 6Q18 6 18 11Q18 6 13 6Q18 6 18 1Z";
  t.innerHTML = `<svg class="mark" style="--s:${size}px" viewBox="95 95 322 322" aria-hidden="true">
    <g class="melt">
    <g class="pc p1"><path d="M250 107V250H107C107 171 171 107 250 107Z" opacity=".75"/></g>
    <g class="pc p2"><path d="M261 179A72 72 0 1 1 405 179A72 72 0 1 1 261 179Z"/></g>
    <g class="pc p3"><path d="M250 261V404H107Z"/></g>
    <g class="pc p4"><path d="M261 261H404C404 340 340 404 261 404Z" opacity=".88"/></g>
    </g>
    <g transform="translate(95 95) scale(13.4)">
      <circle class="dot" style="--dx:-3px;--dy:5px" cx="7.500" cy="11.800" r="1.200"/><circle class="dot" style="--dx:-3px;--dy:-4px" cx="11" cy="11.800" r="1.200"/><circle class="dot" style="--dx:3px;--dy:5px" cx="14.500" cy="11.800" r="1.200"/>
    </g></svg>`;
  const svg = t.content.firstChild;
  svg.morph = morpher(svg);
  return svg;
}

// Morphing: each block reshapes into one part of the chat logo.
// p1, p3 and p4 become the bubble outline; p2 (the circle) becomes the star.
const CHAT = [
  "M12.5 4.1Q11.8 4 11 4C6 4 3 7.2 3 11.5",
  "M18 1Q18 6 23 6Q18 6 18 11Q18 6 13 6Q18 6 18 1Z",
  "M3 11.5C3 13.5 3.7 15.2 5 16.5L4 21L8.8 18.8",
  "M8.8 18.8Q9.8 19 11 19C15.6 19 18.6 16.3 19 12.5"
];
const N = 120;
function sample(d, n) {
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", d);
  const len = p.getTotalLength();
  return Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength(len * i / (n - 1)); return [q.x, q.y]; });
}
// turn a line into a filled shape with rounded ends
function thicken(line, r) {
  const last = line.length - 1;
  const angle = (i) => { const a = line[Math.max(i - 1, 0)], b = line[Math.min(i + 1, last)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const at = (i, t) => [line[i][0] + r * Math.cos(t), line[i][1] + r * Math.sin(t)];
  const cap = (i, from) => Array.from({ length: 9 }, (_, k) => at(i, from - Math.PI * k / 8));
  return [
    ...line.map((_, i) => at(i, angle(i) + Math.PI / 2)),
    ...cap(last, angle(last) + Math.PI / 2),
    ...line.map((_, i) => at(i, angle(i) - Math.PI / 2)).reverse(),
    ...cap(0, angle(0) - Math.PI / 2)
  ];
}
const toD = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
// pick the point order that makes each point travel the shortest distance
function align(from, to) {
  let best, score = Infinity;
  for (const list of [to, [...to].reverse()]) for (let s = 0; s < list.length; s++) {
    let sum = 0;
    for (let i = 0; i < list.length && sum < score; i++) { const q = list[(i + s) % list.length]; sum += (from[i][0] - q[0]) ** 2 + (from[i][1] - q[1]) ** 2; }
    if (sum < score) { score = sum; best = list.map((_, i) => list[(i + s) % list.length]); }
  }
  return best;
}
let shapes;
function buildShapes(blocks) {
  return blocks.map((block, k) => {
    const from = sample(block, N + 1).slice(0, N);
    let target = sample(CHAT[k], 80).map(([x, y]) => [95 + x * 13.4, 95 + y * 13.4]);
    if (k !== 1) target = thicken(target, 14.7);
    const to = sample(toD(target), N + 1).slice(0, N);
    // the in-between blob sits partway from the block to its place in the icon
    const mid = (list, j) => list.reduce((n, q) => n + q[j], 0) / list.length;
    const cx = (mid(from, 0) + mid(to, 0)) / 2, cy = (mid(from, 1) + mid(to, 1)) / 2;
    const ring = Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2; return [cx + 68 * Math.cos(a), cy + 68 * Math.sin(a)]; });
    const blob = align(from, ring);
    return { block, from, blob, to: align(blob, to) };
  });
}
function morpher(svg) {
  const paths = [...svg.querySelectorAll(".pc>path")];
  const blocks = paths.map((p) => p.getAttribute("d"));
  const alpha = paths.map((p) => +(p.getAttribute("opacity") || 1));
  const melt = svg.querySelector(".melt");
  const smooth = (v) => { v = Math.min(Math.max(v, 0), 1); return v * v * (3 - 2 * v); };
  let now = 0, frame;
  // now: 0 = blocks, 1 = chat logo. Halfway, every piece is a wobbling blob.
  function draw(time) {
    const toBlob = smooth(now / .4), toIcon = smooth((now - .6) / .4);
    const liquid = Math.sin(Math.PI * now);
    if (now > 0 && now < 1) melt.setAttribute("filter", "url(#goo)"); else melt.removeAttribute("filter");
    paths.forEach((p, k) => {
      const s = shapes[k];
      const pts = s.from.map((a, i) => [0, 1].map((j) => {
        const soft = a[j] + (s.blob[i][j] - a[j]) * toBlob;
        return soft + (s.to[i][j] - soft) * toIcon;
      }));
      const cx = pts.reduce((n, q) => n + q[0], 0) / N, cy = pts.reduce((n, q) => n + q[1], 0) / N;
      const wavy = pts.map(([x, y]) => {
        const a = Math.atan2(y - cy, x - cx);
        const w = 1 + liquid * (.2 * Math.sin(3 * a + time / 130 + k * 2) + .1 * Math.sin(5 * a - time / 90));
        return [cx + (x - cx) * w, cy + (y - cy) * w];
      });
      p.setAttribute("d", now === 0 ? s.block : toD(wavy));
      p.setAttribute("opacity", alpha[k] + (1 - alpha[k]) * toBlob);
    });
  }
  return (goal) => {
    shapes ||= buildShapes(blocks);
    cancelAnimationFrame(frame);
    const start = now, reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const time = reduced ? 1 : (goal ? 900 : 650) * Math.abs(goal - start) || 1;
    const t0 = performance.now() + (goal && !reduced ? 150 : 0); // show the blocks first
    const step = (t) => {
      const x = Math.min(Math.max((t - t0) / time, 0), 1);
      now = start + (goal - start) * x;
      draw(t);
      if (x < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
}
document.querySelectorAll("[data-mark]").forEach((x) => {
  const svg = mark(x.dataset.mark);
  x.replaceWith(svg);
});
function el(cls, text) {
  const d = document.createElement("div"); d.className = cls; if (text) d.textContent = text; return d;
}
function refresh() {
  send.disabled = !timer && !input.value.trim() && !files.length;
  input.style.height = "auto"; input.style.height = input.scrollHeight + "px";
}
function save() {
  try {
    localStorage.setItem("fruitai-chats", JSON.stringify(chats.map((c) => ({ title: c.title, messages: c.nodes.map((n) =>
      n.data.model === undefined ? n.data : { model: n.data.model, text: n.children[1].children[1].textContent }) }))));
  } catch {}
}
function restore() {
  try {
    let saved = JSON.parse(localStorage.getItem("fruitai-chats"));
    // chats from the previous interface
    saved ||= (JSON.parse(localStorage.getItem("gooseai-conversations")) || []).map((c) => ({ title: c.title, messages: c.messages.map((x) =>
      x.role === "user" ? { text: x.content, files: x.attachments || [] } : { model: Math.max(0, MODELS.findIndex((y) => y.id === c.model)), text: x.content }) }));
    chats = saved.map((c) => ({ title: c.title, nodes: c.messages.map((d) => d.model === undefined ? makeMe(d.text, d.files) : makeAi(d.model, d.text).ai) }));
  } catch {}
}
function show() {
  save();
  home.hidden = !!current; chat.hidden = !current;
  chat.replaceChildren(...(current ? current.nodes : []));
  $("history").replaceChildren(...chats.map((c) => {
    const b = document.createElement("button");
    b.className = "item" + (c === current ? " on" : ""); b.textContent = c.title;
    b.onclick = () => { stop(); current = c; show(); if (phone.matches) app.classList.add("closed"); };
    const row = el("chat-row"), del = document.createElement("button");
    del.className = "del"; del.setAttribute("aria-label", "Delete chat: " + c.title); del.innerHTML = icon("close");
    // first tap asks, second tap deletes
    del.onclick = () => {
      if (del.classList.contains("sure")) return remove(c);
      del.classList.add("sure"); del.textContent = "Delete?";
      setTimeout(() => { del.classList.remove("sure"); del.innerHTML = icon("close"); }, 3000);
    };
    row.append(b, del);
    return row;
  }));
}
function remove(chat) {
  if (chat === current) { stop(); current = null; }
  chats = chats.filter((c) => c !== chat);
  // a branched chat can share files, so keep the ones still in use
  const ids = (c) => c.nodes.flatMap((n) => (n.data.files || []).map((f) => f.id));
  const used = new Set(chats.flatMap(ids));
  deleteFiles(ids(chat).filter((id) => !used.has(id)));
  show();
}
function stop() {
  current?.nodes.forEach((n) => { if (n.classList.contains("busy")) n.children[1].children[2].replaceWith(replyFiles(n.children[1].children[1].textContent)); });
  ctl?.abort(); ctl = null; timer = null;
  current?.nodes.forEach((n) => n.classList.remove("busy"));
  document.querySelectorAll(".talking").forEach((x) => { x.classList.remove("talking"); x.morph(0); }); send.innerHTML = UP; send.setAttribute("aria-label", "Send"); refresh(); save();
}
function act(name, label, run) {
  const b = document.createElement("button");
  b.className = "act"; b.title = label; b.setAttribute("aria-label", label); b.innerHTML = icon(name);
  b.onclick = () => run(b);
  return b;
}
async function copy(text, button) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select();
    const ok = document.execCommand("copy"); t.remove();
    if (!ok) return;
  }
  button.innerHTML = icon("check"); setTimeout(() => button.innerHTML = icon("copy"), 1200);
}
function makeMe(text, attached) {
  const me = el("msg me"), say = el("say"), acts = el("acts");
  me.data = { text, files: attached };
  const row = el("reply-files"); row.append(...attached.map(fileCard));
  say.append(text); say.hidden = !text;
  acts.append(act("pen", "Edit message", () => edit(me)), act("copy", "Copy message", (b) => copy(text, b)));
  me.append(...(attached.length ? [row] : []), say, acts);
  return me;
}
function makeAi(model, text) {
  const ai = el("msg ai"), orb = mark(44), col = el(""), by = el("by"), body = el("", text), acts = el("acts");
  ai.data = { model };
  by.innerHTML = logo(MODELS[model].logo) + MODELS[model].name;
  orb.classList.add("reply");
  acts.append(act("copy", "Copy reply", (b) => copy(body.textContent.trim(), b)), act("branch", "Branch into a new chat", () => branch(ai)));
  col.append(by, body, replyFiles(text || ""), acts);
  ai.append(orb, col);
  return { ai, orb, body };
}
// a new chat holding everything up to this reply; the old chat stays as it is
function branch(ai) {
  stop();
  const upTo = current.nodes.slice(0, current.nodes.indexOf(ai) + 1);
  const nodes = upTo.map((n) => n.data.model === undefined
    ? makeMe(n.data.text, n.data.files)
    : makeAi(n.data.model, n.children[1].children[1].textContent).ai);
  current = { title: current.title.replace(/^Branch: /, "").replace(/^/, "Branch: "), nodes };
  chats.unshift(current); show();
}
function edit(me) {
  stop();
  current.nodes.forEach((n) => n.restore?.());
  const say = me.querySelector(".say"), old = [...say.childNodes];
  const box = document.createElement("textarea"), row = el("edit-row"), cancel = document.createElement("button"), ok = document.createElement("button");
  box.value = me.data.text; box.setAttribute("aria-label", "Edit message");
  cancel.textContent = "Cancel"; ok.textContent = "Send";
  me.restore = () => { me.classList.remove("editing"); say.replaceChildren(...old); me.restore = null; };
  cancel.onclick = () => me.restore();
  // sending an edit replaces this message and everything after it
  ok.onclick = () => {
    const text = box.value.trim(), attached = me.data.files;
    if (!text && !attached.length) return;
    stop();
    const i = current.nodes.indexOf(me);
    current.nodes.length = i;
    if (!i) current.title = text || attached[0].name;
    reply(text, attached);
  };
  box.onkeydown = (e) => {
    if (e.key === "Escape") me.restore();
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ok.onclick(); }
  };
  row.append(cancel, ok);
  me.classList.add("editing"); say.replaceChildren(box, row);
  const grow = () => { box.style.height = "auto"; box.style.height = box.scrollHeight + "px"; };
  box.oninput = grow; grow(); box.focus();
}
function submit() {
  const text = input.value.trim();
  if (!text && !files.length) return;
  if (!current) { current = { title: text || files[0].name, nodes: [] }; chats.unshift(current); }
  const attached = files;
  input.value = ""; files = []; $("files").replaceChildren();
  reply(text, attached);
}
function reply(text, attached) {
  const { ai, orb, body } = makeAi(m, "");
  ai.classList.add("busy");
  current.nodes.push(makeMe(text, attached), ai);
  timer = true;
  show();

  // next frame, so the blocks start morphing while they bounce into place
  requestAnimationFrame(() => requestAnimationFrame(() => { if (timer) { orb.classList.add("talking"); orb.morph(1); } }));
  send.classList.remove("fly"); send.getBoundingClientRect(); send.classList.add("fly");
  send.innerHTML = STOP; send.setAttribute("aria-label", "Stop");
  refresh();
  stream(current.nodes.slice(0, -1), body);
}
// words animate in one by one, spaces stay plain text so lines still wrap
function write(body, text) {
  const box = $("scroll"), atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (!part.trim()) { body.append(part); continue; }
    const s = document.createElement("span"); s.className = "word"; s.textContent = part; body.append(s);
  }
  if (atEnd) box.scrollTop = box.scrollHeight;
}
async function stream(nodes, body) {
  const mine = (ctl = new AbortController()), model = MODELS[m].id;
  try {
    const messages = await Promise.all(nodes.slice(-10).map(async (n) => n.data.model === undefined
      ? { role: "user", content: n.data.text, attachments: await Promise.all(n.data.files.map(async (a) => ({ name: a.name, kind: a.kind, ...(await loadFile(a.id)) }))) }
      : { role: "assistant", content: n.children[1].children[1].textContent }));
    const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages, model }), signal: mine.signal });
    if (!res.ok || !res.body) throw new Error("error " + res.status);
    for await (const event of streamChat(res.body.getReader())) {
      if (mine.signal.aborted) return;
      if (event.done) break;
      if (event.error) throw new Error(event.error);
      if (event.message) write(body, event.message);
    }
    if (!body.textContent) write(body, "No reply came back. Please try again.");
  } catch (err) {
    if (mine.signal.aborted) return;
    write(body, (body.textContent ? "\n\n" : "") + "Couldn't get a reply: " + err.message);
  }
  if (ctl === mine) stop();
}
function chip(name, removable) {
  const c = el("chip");
  c.innerHTML = icon("file");
  c.append(name);
  if (removable) c.insertAdjacentHTML("beforeend", icon("close"));
  return c;
}
async function addFiles(list) {
  for (const file of [...list]) {
    try {
      for (const f of await readFile(file)) {
        await saveFile(f.id, { text: f.text, dataUrl: f.dataUrl });
        const item = { id: f.id, name: f.name, kind: f.kind };
        files.push(item);
        const c = chip(f.name, true);
        c.onclick = (e) => { if (!e.target.closest("svg")) return openFile(item); const i = files.indexOf(item); if (i < 0) return; files.splice(i, 1); c.classList.add("out"); setTimeout(() => c.remove(), 250); refresh(); };
        $("files").append(c);
        refresh();
      }
    } catch (err) {
      input.placeholder = err.message;
    }
  }
}
send.onclick = () => timer ? stop() : submit();
input.oninput = refresh;
input.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (!timer) submit(); } };
document.querySelectorAll(".card").forEach((c) => c.onclick = () => { input.value = c.dataset.q; submit(); });
$("new").onclick = () => { stop(); current = null; show(); if (phone.matches) app.classList.add("closed"); };
$("settings").onclick = () => {
  const open = $("looks").hidden;
  $("looks").hidden = !open; $("settings").setAttribute("aria-expanded", open);
};
document.querySelectorAll(".look").forEach((b) => b.onclick = () => {
  document.documentElement.classList.toggle("mono", b.dataset.look === "mono");
  document.querySelectorAll(".look").forEach((x) => x.setAttribute("aria-pressed", x === b));
});
$("menu").onclick = () => app.classList.toggle("closed");
$("theme").onclick = (e) => {
  const flip = () => document.documentElement.classList.toggle("light");
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion:reduce)").matches) return flip();
  const r = e.currentTarget.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
  document.startViewTransition(flip).ready.then(() => document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(150vmax at ${x}px ${y}px)`] },
    { duration: 800, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" }));
};
document.querySelectorAll(".card").forEach((c) => {
  c.onpointermove = (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty("--ry", ((e.clientX - r.x) / r.width - .5) * 18 + "deg");
    c.style.setProperty("--rx", (.5 - (e.clientY - r.y) / r.height) * 18 + "deg");
  };
  c.onpointerleave = () => { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); };
});
const menuList = $("menuList"), modelBtn = $("model");
function openMenu(open) { menuList.classList.toggle("hide", !open); modelBtn.setAttribute("aria-expanded", open); }
function pick(i) {
  m = i; modelBtn.innerHTML = logo(MODELS[m].logo) + MODELS[m].name;
  menuList.replaceChildren(...MODELS.map((x, n) => {
    const b = document.createElement("button");
    b.setAttribute("role", "menuitemradio"); b.setAttribute("aria-checked", n === m);
    b.innerHTML = `${logo(x.logo)}<span>${x.name}<small>${x.desc}</small></span>`;
    b.onclick = () => { pick(n); openMenu(false); };
    return b;
  }));
}
pick(0);
restore();
show();
modelBtn.onclick = () => openMenu(menuList.classList.contains("hide"));
addEventListener("pointerdown", (e) => { if (!e.target.closest(".picker")) openMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape") openMenu(false); });
$("attach").onclick = () => $("picker").click();
$("picker").onchange = (e) => { addFiles(e.target.files); e.target.value = ""; };
ondragover = (e) => { e.preventDefault(); $("composer").classList.add("drag"); };
ondragleave = (e) => { if (!e.relatedTarget) $("composer").classList.remove("drag"); };
ondrop = (e) => { e.preventDefault(); $("composer").classList.remove("drag"); addFiles(e.dataTransfer.files); };

// light and dark, in Settings and on the sun button
const looks = () => document.querySelectorAll(".look").forEach((b) => {
  const root = document.documentElement.classList;
  b.setAttribute("aria-pressed", b.dataset.theme ? (b.dataset.theme === "light") === root.contains("light") : (b.dataset.look === "mono") === root.contains("mono"));
});
document.querySelectorAll(".look").forEach((b) => b.onclick = () => {
  if (b.dataset.theme) document.documentElement.classList.toggle("light", b.dataset.theme === "light");
  else document.documentElement.classList.toggle("mono", b.dataset.look === "mono");
  looks();
});
new MutationObserver(() => {
  looks();
  try { localStorage.setItem("fruitai-look", document.documentElement.className); } catch {}
}).observe(document.documentElement, { attributeFilter: ["class"] });
looks(); // tick the saved choices in Settings

// our own attach menu, then the computer's file window
const menu = el(""); menu.id = "attach-menu"; menu.hidden = true;
menu.innerHTML = '<p class="menu-title">Attach to message</p>';
[["photo", "Photos", "image/*"], ["file", "Documents", ".pdf,.docx,.xlsx,.pptx,.odt"], ["copy", "Zip archive", ".zip,.jar,.gz"], ["codefile", "Code or text", ".txt,.js,.jsx,.ts,.py,.json,.md,.css,.html"], ["folder", "Any file", ""]].forEach(([name, label, accept]) => {
  const b = document.createElement("button"); b.innerHTML = icon(name) + label;
  b.onclick = () => { $("picker").accept = accept; $("picker").click(); menu.hidden = true; };
  menu.append(b);
});
const attachButton = $("attach"), holder = el("picker");
attachButton.replaceWith(holder); holder.append(attachButton, menu);
attachButton.onclick = () => menu.hidden = !menu.hidden;
document.addEventListener("pointerdown", (e) => { if (!holder.contains(e.target)) menu.hidden = true; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.hidden = true; });

// speak your message
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
$("mic").onclick = () => {
  if (rec) return rec.stop();
  if (!Speech) return input.placeholder = "Voice typing isn't available in this browser";
  rec = new Speech(); rec.continuous = true; rec.lang = navigator.language;
  rec.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) input.value += (input.value ? " " : "") + e.results[i][0].transcript.trim(); refresh(); };
  rec.onerror = (e) => input.placeholder = "Voice typing failed: " + e.error;
  rec.onend = () => { rec = null; $("mic").setAttribute("aria-pressed", "false"); $("mic").style.background = ""; };
  rec.start(); $("mic").setAttribute("aria-pressed", "true"); $("mic").style.background = "var(--panel)";
};
}
