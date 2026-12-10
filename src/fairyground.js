var fairyground_url = "https://play.fairy-stockfish.org/share.html";

export var GetFairygroundLink = () => {
    const fake_url = new URL(window.location.href.replace("#", "?"));
    const search = new URLSearchParams(fake_url.search);
    const fairyground_share_url = new URL(fairyground_url);
    const fairyground_share_search = new URLSearchParams();
    const pgn = search.get("pgn");
    if (pgn) {
        fairyground_share_search.append("pgn", pgn);
    }
    const ini = search.get("ini");
    if (ini) {
        fairyground_share_search.append("ini", ini);
    }
    const css = search.get("css");
    if (css) {
        fairyground_share_search.append("css", css);
    }
    fairyground_share_url.search = fairyground_share_search.toString();
    return fairyground_share_url.toString().replace("?", "#");
}

export var Free = () => {
    fairyground_url = null;
    GetFairygroundLink = null;
    Free = null;
}
