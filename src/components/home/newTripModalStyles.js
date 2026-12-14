import { StyleSheet } from 'react-native';
import colors from '../../constants/colors';
import { SCREEN_PADDING } from '../../constants/layout';
import { fonts, rem } from '../../constants/typography';

const divider = '#DCE7E0';

export default StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(18, 37, 29, 0.52)',
  },
  dismissArea: { alignSelf: 'stretch', flex: 1 },
  sheet: {
    width: '100%',
    maxWidth: 576,
    maxHeight: '92%',
    flexShrink: 1,
    overflow: 'hidden',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: SCREEN_PADDING,
    paddingTop: 22,
    paddingBottom: 18,
    backgroundColor: colors.brand[50],
    borderBottomWidth: 1,
    borderBottomColor: divider,
  },
  headerText: { flex: 1 },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: rem(1.9),
    lineHeight: rem(2.25),
    color: colors.ink,
  },
  subtitle: { marginTop: 4, color: '#466358' },
  closeButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
  },
  scroll: { flexGrow: 0 },
  form: { paddingHorizontal: SCREEN_PADDING, paddingTop: 20, paddingBottom: 24 },
  sectionTitle: {
    fontFamily: fonts.extrabold,
    fontSize: rem(1.125),
    lineHeight: rem(1.5),
    color: colors.ink,
  },
  dividedSection: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: divider,
  },
  firstField: { marginTop: 12 },
  dates: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
  dateField: { flexBasis: 144, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  error: { marginTop: rem(1), color: '#B42318' },
  // Keep the actions in their own surface below the scrollable form.
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: SCREEN_PADDING,
    borderTopWidth: 1,
    borderTopColor: divider,
    backgroundColor: '#FFFFFF',
  },
  action: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cancelButton: { flex: 1, backgroundColor: colors.brand[50] },
  saveButton: { flex: 2, backgroundColor: colors.brand[700] },
  secondaryActive: { backgroundColor: colors.brand[100] },
  primaryActive: { backgroundColor: '#075D3E' },
  focus: { outlineColor: colors.brand[700], outlineStyle: 'solid', outlineWidth: 2, outlineOffset: 2 },
  actionLabel: { fontFamily: fonts.bold, textAlign: 'center' },
  saveLabel: { color: '#FFFFFF' },
});
