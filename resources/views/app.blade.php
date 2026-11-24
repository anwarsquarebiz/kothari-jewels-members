<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" style="color-scheme: light">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Keep the document light even if the OS prefers dark --}}
        <script>
            (function() {
                document.documentElement.classList.remove('dark');
                document.documentElement.style.colorScheme = 'light';
            })();
        </script>

        <style>
            html {
                background-color: oklch(1 0 0);
                color-scheme: light;
            }
        </style>

        @php
            $shareTitle = ($page['component'] ?? null) === 'Home'
                ? 'Kothari 1937 · Fine Jewellery · Altamount Road, Mumbai'
                : 'Kothari 1937';
            $shareDescription = 'Kothari 1937. A new expression of our house, at Silverene, 32 Altamount Road, Mumbai.';
            $shareUrl = request()->fullUrl();
            $shareImage = request()->getSchemeAndHttpHost().'/images/landing/house.webp';
        @endphp

        <title inertia>{{ $shareTitle }}</title>
        <meta name="description" content="{{ $shareDescription }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Kothari 1937">
        <meta property="og:title" content="{{ $shareTitle }}">
        <meta property="og:description" content="{{ $shareDescription }}">
        <meta property="og:url" content="{{ $shareUrl }}">
        <meta property="og:image" content="{{ $shareImage }}">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $shareTitle }}">
        <meta name="twitter:description" content="{{ $shareDescription }}">
        <meta name="twitter:image" content="{{ $shareImage }}">

        <link rel="icon" href="/media/kothari-1937-logo-no-bg.svg" type="image/png">
        <link rel="apple-touch-icon" href="/media/kothari-1937-logo-no-bg.svg">

        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class=" antialiased">
        @inertia
    </body>
</html>
