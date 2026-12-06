const seold=function(n){
	let s='';
	if(n && n.site==="main"){
		s=getMain();
	}
	return s;
}
module.exports={seold}
function getMain(){
	return `
	<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://chatikon.ru",
      "url": "https://chatikon.ru",
      "name": "chatikon.ru",
      "alternateName": "Чат рулетка и стриминговая платформа chatikon",
      "inLanguage": "ru-RU",
      "description": "Стриминговая платформа реального времени: прямые эфиры с веб-камеры, браузерные игры со стримингом и видеочат для знакомств.",
      "publisher": { "@id": "https://chatikon.ru#organization" }
    },
    {
      "@type": "Organization",
      "@id": "https://chatikon.ru#organization",
      "name": "chatikon.ru",
      "url": "https://chatikon.ru",
      "logo": {
        "@type": "ImageObject",
        "url": "https://chatikon.ru/512x512.png",
        "width": 512,
        "height": 512
      }
    },
    {
      "@type": ["WebApplication", "BroadcastService"],
      "@id": "https://chatikon.ru#platform",
      "name": "chatikon.ru — стриминговая платформа, игры и видеочат",
      "url": "https://chatikon.ru",
      "inLanguage": "ru-RU",
      "applicationCategory": [
        "MultimediaApplication",
        "GameApplication",
        "SocialNetworkingApplication"
      ],
      "operatingSystem": "All",
      "browserRequirements": "Requires WebRTC, camera and microphone",
      "featureList": [
        "Прямые трансляции с веб-камеры на широкую аудиторию в реальном времени без задержек",
        "Браузерные игры с одновременным стримингом геймплея и веб-камеры",
        "Видеочат (чат-рулетка) для случайных знакомств без регистрации"
      ],
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "RUB"
      },
      "provider": { "@id": "https://chatikon.ru#organization" },
      "hasPart": [
        {
          "@type": "WebPage",
          "name": "Браузерные игры со стримингом",
          "url": "https://chatikon.ru/games/"
        },
        {
          "@type": "WebPage",
          "name": "Прямые эфиры с веб-камеры",
          "url": "https://chatikon.ru/"
        },
        {
          "@type": "WebPage",
          "name": "Чат-рулетка для знакомств",
          "url": "https://chatikon.ru/rouletka/"
        }
      ]
    }
  ]
}
</script>`;
}
