import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { Add, ContentCopy, DeleteOutline } from "@mui/icons-material";
import { useSheets, sheetName, openSheet, newSheet, duplicateSheet, deleteSheet, Sheet } from "../HandleData/SheetLibrary";

export default function SheetsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lib = useSheets();
  const [toDelete, setToDelete] = useState<Sheet | null>(null);
  const sheets = lib ? [...lib.sheets].sort((a, b) => b.updated - a.updated) : [];

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>{"Sheets"}</DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <List dense>
            {sheets.map((s) => (
              <ListItem
                key={s.id}
                disablePadding
                secondaryAction={
                  <>
                    <Tooltip title="Duplicate">
                      <IconButton onClick={() => duplicateSheet(s.id)} aria-label="Duplicate">
                        <ContentCopy fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton edge="end" onClick={() => setToDelete(s)} aria-label="Delete">
                        <DeleteOutline fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </>
                }
              >
                <ListItemButton
                  selected={s.id === lib?.activeId}
                  onClick={() => {
                    openSheet(s.id);
                    onClose();
                  }}
                  sx={{ pr: 12 }}
                >
                  <ListItemText
                    primary={sheetName(s) + (s.id === lib?.activeId ? "  (editing)" : "")}
                    secondary={`Edited ${new Date(s.updated).toLocaleString()}`}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "space-between", px: 2 }}>
          <DialogContentText variant="caption">
            {"Saved in this browser only. Use Save JSON for backups or other devices."}
          </DialogContentText>
          <span>
            <Button
              startIcon={<Add />}
              onClick={() => {
                newSheet();
                onClose();
              }}
            >
              {"New sheet"}
            </Button>
            <Button onClick={onClose}>{"Close"}</Button>
          </span>
        </DialogActions>
      </Dialog>

      <Dialog open={!!toDelete} onClose={() => setToDelete(null)}>
        <DialogContent>
          <DialogContentText>
            {`Delete "${toDelete ? sheetName(toDelete) : ""}"? This can't be undone.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setToDelete(null)}>{"Cancel"}</Button>
          <Button
            color="warning"
            onClick={() => {
              if (toDelete) deleteSheet(toDelete.id);
              setToDelete(null);
            }}
          >
            {"Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
