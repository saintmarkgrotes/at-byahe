# At Byahe

An offline travel planner built with Expo SDK 58 and React Native, styled with `StyleSheet`. No account, server, or API keys are required.

Component styles live alongside their components in `StyleSheet.create` blocks. Shared colors, fonts, sizing, and shadows live in `src/constants`; reusable components accept `style` overrides.

## Run

Use Node 22.13+ on the Node 22 release line, Node 24.3+, or Node 26+. Odd-numbered Node releases are not supported by Expo SDK 58.

```sh
npm ci
npm start
npm run android
npm run ios
npm run web
```

Android/iOS require an emulator, simulator, or a compatible Expo Go/development build. iOS simulators require macOS.

## Local data

Trips, plans, packing lists, notes, and your first name are saved with AsyncStorage on the current device/browser. Data loads before editing is enabled. Failed reads do not overwrite existing data; failed saves show a retry action. Data is not synced or backed up remotely. Uninstalling the app or clearing app/browser data removes it.

Select a trip from Home or use the trip switcher in Itinerary/Packing. Add plans to any day within the trip dates. To shorten trip dates, first move or delete any plans outside the new range. Deleting a trip removes its plans, notes, packing list, and reviewed-day progress.

Use **Activity day** in New Trip or Add/Edit Plan to choose Day One, Day Two, or a later day. Each choice shows its calendar date, and all activities in that plan use the selected day. Add another plan to schedule activities on a different day. New trips default to Day One; if you shorten the dates beyond the selected activity day, choose a valid day before saving.

Trip status follows calendar dates. Reviewed days are marked manually, separately from individual activity checkboxes; changing a plan clears its reviewed-day marker.

## Checks

```sh
npm test
npm run lint
npx expo export --platform all
```

For device verification: create an empty trip, add plans on multiple dates, edit and delete plans, pack/rename items, switch trips, edit trip dates, add notes/name, close and reopen the app, and delete the selected trip. Test keyboard behavior and date/time pickers on both Android and iOS.
