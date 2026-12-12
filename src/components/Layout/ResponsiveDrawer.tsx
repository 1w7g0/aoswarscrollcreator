import * as React from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Shield, Home, RestartAlt, Download, GitHub, CloudDownload, CloudUpload } from "@mui/icons-material";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

import ExportData from "../HandleData/ExportData";
import { ImportData } from "../HandleData/ImportData";
import { newSheet, whenSheetsReady } from "../HandleData/SheetLibrary";
import SheetsDialog from "./SheetsDialog";
import LibraryBooks from "@mui/icons-material/LibraryBooks";
import {
  createShareLink,
  readShareLink,
  clearShareLink,
  isShareLink,
  SHARE_EXPIRY_DAYS,
} from "../HandleData/ShareLink";
import Tooltip from "@mui/material/Tooltip";
import { store } from "../../store/store";
import LinkIcon from "@mui/icons-material/Link";
import Snackbar from "@mui/material/Snackbar";

import { initDownload } from "../WarscrollCard/WarscrollCardSlice";
import { useDispatch } from "react-redux";
import ResetWarscroll from "../HandleData/ResetWarscroll";
import { Dialog, DialogActions, DialogContent, DialogContentText, Button } from "@mui/material";

const drawerWidth = 240;

export default function ResponsiveDrawer() {
  const [isResetPrompt, setIsResetPrompt] = React.useState(false);

  const dispatch = useDispatch();

  const [toast, setToast] = React.useState("");

  const [sharing, setSharing] = React.useState(false);

  const handleShare = async () => {
    setSharing(true);
    try {
      const { url, expires } = await createShareLink(store.getState());
      await navigator.clipboard.writeText(url);
      setToast(
        expires
          ? `Link copied. It expires on ${expires.toLocaleDateString()}, so keep a Save JSON copy too.`
          : "Couldn't reach dpaste, so a long link was copied instead (it doesn't expire)."
      );
    } catch (e) {
      console.error("Share link failed", e);
      setToast("Couldn't create a share link");
    } finally {
      setSharing(false);
    }
  };

  const [sheetsOpen, setSheetsOpen] = React.useState(false);

  // Start the sheet library, then open any share link as its own sheet (so it never overwrites one).
  // Also on hash changes, so pasting a link into a tab already on the site works.
  React.useEffect(() => {
    let cancelled = false;
    const openLink = () => {
      if (cancelled || !isShareLink()) return;
      readShareLink()
        .then((data) => {
          if (!data || typeof data !== "object") return;
          newSheet(data);
          clearShareLink();
          setToast("Loaded shared warscroll");
        })
        .catch((e) => {
          console.error("Bad share link", e);
          clearShareLink();
          setToast(
            e instanceof Error && e.message === "expired"
              ? `That share link has expired (links last ${SHARE_EXPIRY_DAYS} days)`
              : "That share link is broken or couldn't be loaded"
          );
        });
    };
    const onLink = () => whenSheetsReady().then(openLink);
    onLink();
    window.addEventListener("hashchange", onLink);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", onLink);
    };
  }, []);

  const handleDownload = () => {
    dispatch(initDownload()); // Dispatch the downloadImage action
  };

  const [isClosing, setIsClosing] = React.useState(false);
  const handleToggleDrawer = () => {
    setIsClosing((o) => !o);
  };

  const handleOpenGithub = () => {
    window.open("https://github.com/Lordbaconbane");
  };

  const exportData = ExportData(); // Get the exportData function from the custom hook

  const { importData, fileInputRef, handleFileChange } = ImportData();
  const handleDownloadClick = (index: number) => {
    if (index == 0) {
      exportData();
    } else if (index == 1) {
      importData(); // Trigger the file input dialog
    }
  };

  const handleResetDialog = () => {
    setIsResetPrompt((o) => !o);
  };

  const resetWarscroll = ResetWarscroll();
  const handleResetWarscroll = () => {
    resetWarscroll();
    handleResetDialog();
  };

  //const handleWarscrollReset = () => {};

  const MenuIcon = () => {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="#000000">
        <path d="M0 0h24v24H0z" fill="none" />
        <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
      </svg>
    );
  };

  const drawer = (
    <Box>
      {/* Top section of list */}
      <Divider />
      <List>
        {["Warscroll Designer" /*"Spearhead"*/].map((text, index) => (
          <ListItem key={text} disablePadding>
            <ListItemButton>
              <ListItemIcon>{index % 2 === 0 ? <Home /> : <Shield />}</ListItemIcon>
              <ListItemText
                primary={text}
                primaryTypographyProps={{
                  sx: {
                    fontSize: { xs: "0.875rem", sm: "1rem" }, // Smaller font size on mobile
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />

      <List>
        {["Download Warscroll Data", "Import Warscroll Data"].map((text, index) => (
          <ListItem key={text} disablePadding>
            <ListItemButton onClick={() => handleDownloadClick(index)}>
              <ListItemIcon>
                {index % 2 === 0 ? <CloudDownload /> : <CloudUpload> </CloudUpload>}
              </ListItemIcon>
              <ListItemText
                primary={text}
                primaryTypographyProps={{
                  sx: {
                    fontSize: { xs: "0.875rem", sm: "1rem" }, // Smaller font size on mobile
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <input
        type="file"
        ref={fileInputRef}
        style={{ display: "none" }}
        accept=".json"
        onChange={handleFileChange}
      />
      <Divider />

      {/* Bottom section of list */}
      <List>
        {["Reset Warscroll"].map((text, index) => (
          <ListItem key={text} disablePadding>
            <ListItemButton onClick={() => handleResetDialog()}>
              <ListItemIcon>
                {index % 2 === 0 ? <RestartAlt sx={{ color: "red" }} /> : <RestartAlt />}
              </ListItemIcon>
              <ListItemText
                primary={text}
                primaryTypographyProps={{
                  sx: {
                    fontSize: { xs: "0.875rem", sm: "1rem" }, // Smaller font size on mobile
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Dialog
        open={isResetPrompt}
        onClose={handleResetDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            <Typography
              component="div"
              sx={{
                fontSize: { xs: "0.5rem", sm: "1.25rem" }, // Smaller font size on mobile
              }}
            >
              {"Reset this warscroll? This action cannot be undone."}
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleResetDialog}>
            <Typography component="div" variant="button">
              {"No."}
            </Typography>
          </Button>
          <Button onClick={handleResetWarscroll} color="warning">
            <Typography variant="button" component="div">
              {"Reset Warscroll."}
            </Typography>
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  return (
    <Box sx={{ flexGrow: 1 }}>
      <CssBaseline />
      <AppBar
        position="absolute"
        sx={{
          mr: "2s",
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 48, sm: 64 }, // Smaller toolbar height on mobile
            px: { xs: 1, sm: 2 }, // Smaller padding on mobile
          }}
        >
          {/* Menu icon */}
          <IconButton
            color="inherit"
            aria-label="open drawer"
            size="large"
            edge="start"
            onClick={handleToggleDrawer}
            sx={{}}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h5"
            component="div"
            sx={{
              fontSize: { xs: "1rem", sm: "1.5rem" }, // Smaller font size on mobile
            }}
          >
            {"AoS Warscroll Creator "}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontStyle: "italic",
              whiteSpace: "pre-wrap",
              fontSize: { xs: "0.5rem", sm: "1.25rem" }, // Smaller font size on mobile
            }}
          >
            {" by Lordbaconbane"}
          </Typography>
          <Typography
            variant="h5"
            component="div"
            sx={{
              ml: { xs: 0.5, sm: 1.5 },
              fontSize: { xs: "1rem", sm: "1.5rem" }, // Smaller font size on mobile
            }}
          >
            {"Wah-edition "}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontStyle: "italic",
              whiteSpace: "pre-wrap",
              fontSize: { xs: "0.5rem", sm: "1.25rem" }, // Smaller font size on mobile
            }}
          >
            {" by Halite"}
          </Typography>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            size="large"
            sx={{ justifyContent: "left", ml: 1 }}
            onClick={handleOpenGithub}
          >
            <GitHub />
          </IconButton>
          <Box
            sx={{
              whiteSpace: "pre-wrap",
              flexGrow: 1,
            }}
          ></Box>

          {/* Sheets / save / load / export */}
          <Button color="inherit" startIcon={<LibraryBooks />} onClick={() => setSheetsOpen(true)} sx={{ mr: 1 }}>
            {"Sheets"}
          </Button>
          <Button color="inherit" startIcon={<CloudDownload />} onClick={() => exportData()} sx={{ mr: 1 }}>
            {"Save JSON"}
          </Button>
          <Button color="inherit" startIcon={<CloudUpload />} onClick={() => importData()} sx={{ mr: 1 }}>
            {"Load JSON"}
          </Button>
          <Tooltip title={`Copies a short link. Links expire after ${SHARE_EXPIRY_DAYS} days, so keep a Save JSON copy.`}>
            <span>
              <Button
                color="inherit"
                startIcon={<LinkIcon />}
                onClick={handleShare}
                disabled={sharing}
                sx={{ mr: 1 }}
              >
                {sharing ? "Sharing…" : "Share link"}
              </Button>
            </span>
          </Tooltip>
          <Button color="inherit" startIcon={<Download />} onClick={handleDownload}>
            {"PNG"}
          </Button>
        </Toolbar>
      </AppBar>
      <SheetsDialog open={sheetsOpen} onClose={() => setSheetsOpen(false)} />
      <Snackbar
        open={!!toast}
        autoHideDuration={7000}
        onClose={() => setToast("")}
        message={toast}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />

      {/* Box with drawer */}
      <Box
        component="nav"
        sx={{
          width: {},
          flexShrink: { sm: 0 },
        }}
        aria-label="mailbox folders"
      >
        <Drawer
          variant="persistent"
          sx={{
            display: { xs: 12, sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              mt: "65px",
            },
          }}
          open={isClosing}
        >
          {drawer}
        </Drawer>
      </Box>
    </Box>
  );
}
