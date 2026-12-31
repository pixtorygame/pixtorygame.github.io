// The YouTube player is loaded only after the visitor presses play.
// Without this script the links simply open the video on YouTube.
document.addEventListener('click', function (event) {
	var link = event.target.closest('.video-play');
	if (!link || event.ctrlKey || event.metaKey || event.shiftKey) {
		return;
	}
	event.preventDefault();
	var player = document.createElement('iframe');
	player.className = 'youtube-video';
	player.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.video + '?autoplay=1&rel=0';
	player.title = link.dataset.title;
	player.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
	player.referrerPolicy = 'strict-origin-when-cross-origin';
	player.allowFullscreen = true;
	link.replaceWith(player);
	player.focus();
});
