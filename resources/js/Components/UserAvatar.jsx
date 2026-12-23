import React, { useEffect, useState } from 'react';

export default function UserAvatar({
    src,
    name = '',
    className = '',
    fallbackClassName = '',
    fallbackContent = null,
}) {
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        setFailed(false);
    }, [src]);

    if (src && !failed) {
        return (
            <img
                src={src}
                alt={name || 'Avatar pengguna'}
                referrerPolicy="no-referrer"
                decoding="async"
                onError={() => setFailed(true)}
                className={className}
            />
        );
    }

    if (fallbackContent) {
        return fallbackContent;
    }

    return (
        <div className={fallbackClassName} aria-label={name || 'Avatar pengguna'}>
            {name ? name.charAt(0).toUpperCase() : 'U'}
        </div>
    );
}
