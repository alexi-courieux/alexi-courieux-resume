import { assetUrl } from "../../utils/assetUrl.ts";
import { Modal, Box, CardMedia, Typography, Divider, IconButton, useTheme as muiTheme, useMediaQuery } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import { FC, useEffect } from "react";
import SkillsShowcase from "../skills/skillsShowcase";
import { useI18n } from "../../hooks/useI18n";
import useSkillApi from "../../hooks/useSkillApi";
import Loading from "../loading";
import { State } from "../../models/requestState";
import ErrorMessage from "../ErrorMessage";
import { ExperienceSchema } from "../../api/generated";
import { useTheme } from "../../hooks/useTheme";
import { ThemeMode } from "../../contextProviders/ThemeContext";

interface IProps {
    modalExperience: ExperienceSchema| null;
    setModalExperience: (experience: ExperienceSchema | null) => void;
}

const ExperienceModal: FC<IProps> = ({ modalExperience , setModalExperience }) => {
    const { t, formatDate } = useI18n();
    const theme = muiTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const themeMode = useTheme().mode;
    const { list: listSkills, getState: getSkillsState, skills } = useSkillApi({});

    useEffect(() => {
        if (modalExperience) {
            void listSkills(modalExperience.id);
        }
    }, [modalExperience, listSkills]);

    let skillContent;
    switch (getSkillsState.state) {
        case State.PENDING:
            skillContent = <Loading messageKey="resume.skill.loading" />;
            break;
        case State.FAILURE:
            skillContent = <ErrorMessage retryFunction={() => listSkills(modalExperience?.id)} />;
            break;
        case State.SUCCESS:
            skillContent = <SkillsShowcase skills={skills} compact />;
            break;
    }

    return (
        <Modal
            open={modalExperience !== null}
            onClose={() => setModalExperience(null)}
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
        >
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: { xs: "90%", md: "60%" },
                    bgcolor: theme.palette.background.paper,
                    border: `1px solid ${theme.palette.divider}`,
                    borderRadius: 3,
                    maxHeight: "80vh",
                    display: "flex",
                    flexDirection: "column",
                    p: 3,
                }}
            >
                <IconButton onClick={() => setModalExperience(null)} sx={{ position: "absolute", top: 20, right: 44, zIndex: 1 }} aria-label={t("resume.experience.modal.close")}>
                    <CloseIcon />
                </IconButton>
                {modalExperience && (
                    <Box
                        sx={{
                            p: 2,
                            overflowY: "auto",
                            minHeight: 0,
                            // default scrollbar, but the scroll area is inset by the corner radius so rounded corners never clip it
                            scrollbarGutter: "stable",
                        }}
                    >
                        <Box sx={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 2, alignItems: "center" }}>
                            <CardMedia
                                component="img"
                                height="140"
                                image={assetUrl(themeMode === ThemeMode.Dark ? modalExperience.imageUriDark ?? modalExperience.imageUri : modalExperience.imageUri)}
                                alt={modalExperience.imageAlt}
                                sx={{ objectFit: "contain", mb: 2, maxWidth: "200px" }}
                            />
                            <Typography variant="h4" id="modal-title" gutterBottom sx={{ flexGrow: 1, textAlign: "center" }}>
                                {modalExperience.companyName}
                            </Typography>
                        </Box>
                        <Divider />
                        <Box id="modal-description" sx={{ mt: 2 }}>
                            <Typography variant="h6" gutterBottom>
                                {t("resume.experience.modal.position")} {modalExperience.position}
                            </Typography>
                            <Typography variant="subtitle1" gutterBottom>
                                {t("resume.experience.modal.date")} {formatDate(modalExperience.startDate, "MMMM yyyy", true)} - {modalExperience.endDate ? formatDate(modalExperience.endDate, "MMMM yyyy", true) : t("resume.experience.present")}
                            </Typography>
                            <Typography variant="body1" sx={{ mt: 2 }}>
                                {modalExperience.description}
                            </Typography>
                        </Box>
                        <Typography variant="h6" sx={{ mt: 2 }}>
                            {t("resume.experience.modal.skills")}
                        </Typography>
                        <Box sx={{ 
                            mt: 2,
                            transition: "height 0.3s ease-in-out",
                            overflow: "hidden"
                        }}>
                            {skillContent}
                        </Box>
                    </Box>
                )}
            </Box>
        </Modal>
    )
}

export default ExperienceModal;