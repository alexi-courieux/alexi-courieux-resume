import { Box, Typography, useTheme as muiTheme } from "@mui/material";
import { FC } from "react";
import { useI18n } from "../../hooks/useI18n";
import { assetUrl } from "../../utils/assetUrl";
import { ProjectImage } from "../../api/models/project";

interface IProps {
    images?: ProjectImage[];
}

/** Gallery of a project's images, in the order given by the API. Each opens full size in a new tab. */
const ProjectGallery: FC<IProps> = ({ images = [] }) => {
    const { t } = useI18n();
    const theme = muiTheme();

    if (images.length === 0) return null;

    return (
        <>
            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>{t("resume.projects.modal.gallery")}</Typography>
            <Box component="ul" sx={{
                listStyle: "none", m: 0, p: 0, display: "grid", gap: 2,
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 180px), 1fr))", alignItems: "start",
            }}>
                {images.map((image) => {
                    const src = assetUrl(image.uri);
                    return (
                        <li key={image.uri}>
                            <Box component="a" href={src} target="_blank" rel="noopener noreferrer"
                                aria-label={t("resume.projects.modal.galleryImage", { alt: image.alt })} sx={{ display: "block" }}>
                                <Box component="img" src={src} alt={image.alt} loading="lazy"
                                    sx={{ width: "100%", height: "auto", display: "block", borderRadius: 2, border: `1px solid ${theme.palette.divider}` }} />
                            </Box>
                        </li>
                    );
                })}
            </Box>
        </>
    );
};

export default ProjectGallery;
