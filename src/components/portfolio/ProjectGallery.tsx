import { Box, IconButton, Typography, useTheme as muiTheme } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { FC, FocusEvent, useCallback, useEffect, useRef, useState } from "react";
import { useI18n } from "../../hooks/useI18n";
import { assetUrl } from "../../utils/assetUrl";
import { ProjectImage } from "../../api/models/project";

interface IProps {
    images?: ProjectImage[];
}

const GAP_PX = 16;

/**
 * Carousel of a project's images, in the order given by the API.
 *
 * Built on a native scroll-snap track so swipe, trackpad, scrollbar and keyboard (Tab moves focus, and the
 * browser scrolls the focused image into view) all work without scripting. The previous/next buttons are an
 * extra for mouse users. Every image stays in the DOM and in the accessibility tree; nothing auto-plays.
 * Each image opens full size in a new tab.
 */
const ProjectGallery: FC<IProps> = ({ images = [] }) => {
    const { t } = useI18n();
    const theme = muiTheme();
    const trackRef = useRef<HTMLUListElement>(null);
    const [scrollState, setScrollState] = useState({ overflowing: false, canPrev: false, canNext: false });

    const updateScrollState = useCallback(() => {
        const track = trackRef.current;
        if (!track) return;
        const overflowing = track.scrollWidth > track.clientWidth + 1;
        setScrollState({
            overflowing,
            canPrev: track.scrollLeft > 1,
            canNext: track.scrollLeft + track.clientWidth < track.scrollWidth - 1,
        });
    }, []);

    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        updateScrollState();
        const observer = new ResizeObserver(updateScrollState);
        observer.observe(track);
        return () => observer.disconnect();
    }, [images.length, updateScrollState]);

    const scrollByImage = (direction: 1 | -1) => {
        const track = trackRef.current;
        const slide = track?.firstElementChild as HTMLElement | null;
        if (!track || !slide) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        track.scrollBy({ left: direction * (slide.offsetWidth + GAP_PX), behavior: reduceMotion ? "auto" : "smooth" });
    };

    // Scroll-snap fights the browser's own focus scrolling (a Tab-focused image can stay half hidden),
    // so bring the focused image fully into view ourselves.
    const revealSlide = (slide: HTMLElement | null) => {
        const track = trackRef.current;
        if (!track || !slide) return;
        const trackRect = track.getBoundingClientRect();
        const slideRect = slide.getBoundingClientRect();
        const delta = slideRect.left < trackRect.left ? slideRect.left - trackRect.left : Math.max(0, slideRect.right - trackRect.right);
        if (delta === 0) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        track.scrollBy({ left: delta, behavior: reduceMotion ? "auto" : "smooth" });
    };

    if (images.length === 0) return null;

    const navButtonSx = { width: 44, height: 44, border: `1px solid ${theme.palette.divider}` };

    return (
        <Box component="section" role="region" aria-roledescription="carousel" aria-label={t("resume.projects.modal.gallery")} sx={{ mt: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, minHeight: 44 }}>
                <Typography variant="h6" component="h3">{t("resume.projects.modal.gallery")}</Typography>
                {scrollState.overflowing && (
                    <Box sx={{ display: "flex", gap: 1 }}>
                        <IconButton onClick={() => scrollByImage(-1)} disabled={!scrollState.canPrev}
                            aria-label={t("resume.projects.modal.galleryPrevious")} sx={navButtonSx}>
                            <ArrowBackIcon />
                        </IconButton>
                        <IconButton onClick={() => scrollByImage(1)} disabled={!scrollState.canNext}
                            aria-label={t("resume.projects.modal.galleryNext")} sx={navButtonSx}>
                            <ArrowForwardIcon />
                        </IconButton>
                    </Box>
                )}
            </Box>
            <Box component="ul" ref={trackRef} onScroll={updateScrollState} sx={{
                listStyle: "none", m: 0, p: 0, pb: 1, display: "flex", gap: `${GAP_PX}px`, overflowX: "auto",
                scrollSnapType: "x mandatory", scrollPaddingInline: "4px", scrollbarWidth: "thin", overscrollBehaviorX: "contain",
            }}>
                {images.map((image) => {
                    const src = assetUrl(image.uri);
                    return (
                        <Box component="li" key={image.uri} sx={{ flex: "0 0 min(200px, 70%)", scrollSnapAlign: "start" }}>
                            <Box component="a" href={src} target="_blank" rel="noopener noreferrer"
                                onFocus={(e: FocusEvent<HTMLElement>) => revealSlide(e.currentTarget.parentElement)}
                                aria-label={t("resume.projects.modal.galleryImage", { alt: image.alt })}
                                sx={{
                                    display: "block", borderRadius: 2, m: "4px",
                                    "&:focus-visible": { outline: `3px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
                                }}>
                                <Box component="img" src={src} alt={image.alt} loading="lazy" draggable={false}
                                    sx={{ width: "100%", height: "auto", display: "block", borderRadius: 2, border: `1px solid ${theme.palette.divider}` }} />
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
};

export default ProjectGallery;
